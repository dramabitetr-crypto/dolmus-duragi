/* Dolmuş Durağı – oyun kuralları ve ekranlar */
(function () {
  "use strict";
  /* ========== AYARLAR ========== */
  const SURUM = "2.0", FIYAT = { ipucu: 40, cekici: 90, peron: 80 }, DEVAM_FIYAT = 60, MAKS_PERON = 7, BEDAVA_JETON = 50, BEDAVA_GUNLUK = 5;
  const GUNLUK = [{ j: 20 }, { j: 30 }, { j: 40 }, { j: 50, ipucu: 1 }, { j: 60, peron: 1 }, { j: 80 }, { j: 100, cekici: 1 }];
  const MAGAZA = "https://play.google.com/store/apps/details?id=tv.dukkan.dolmusduragi", GIZLILIK = "https://dukkantv.github.io/uygulamalar/dolmus-duragi-gizlilik.html";
  const $ = (s) => document.querySelector(s);

  /* ========== KAYIT ========== */
  const ANAHTAR = "dd_v1";
  const VARSAYILAN = { bolum: 1, jeton: 100, ses: true, muzik: true, titresim: true, dil: "", enIyi: {}, esya: { ipucu: 2, cekici: 1, peron: 1 }, seri: 0, enSeri: 0, gunluk: { son: null, gun: 0 }, bedava: { gun: "", n: 0 }, yorum: 0 };
  let K = (() => { try { const d = JSON.parse(localStorage.getItem(ANAHTAR) || "{}"), k = Object.assign({}, JSON.parse(JSON.stringify(VARSAYILAN)), d); for (const a of ["esya", "gunluk", "bedava"]) k[a] = Object.assign({}, VARSAYILAN[a], d[a] || {}); k.enIyi = d.enIyi || {}; return k; } catch (e) { return JSON.parse(JSON.stringify(VARSAYILAN)); } })();
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(K)); } catch (e) {} };
  Dil.sec(K.dil); Ses.ayarla(() => K);
  const titre = (m) => { if (K.titresim) try { navigator.vibrate && navigator.vibrate(m); } catch (e) {} };

  /* ========== SİMGELER (elle çizilmiş SVG) ========== */
  const yol = { yildiz: "M12 1.8l3 6.4 7 .9-5.100 4.900 1.300 7L12 17.600 5.800 21l1.300-7L2 9.100l7-.9z" };
  const IK = {
    jeton: '<circle cx="12" cy="12.6" r="10" fill="#d98a08"/><circle cx="12" cy="11.6" r="10" fill="#ffc52e"/><circle cx="12" cy="11.6" r="7.2" fill="#ffdc6b"/><path d="M12 6.600l1.500 3.300 3.600.4-2.700 2.400.8 3.600-3.200-1.800-3.200 1.800.8-3.600-2.700-2.400 3.600-.4z" fill="#f09a12"/>',
    ates: '<path d="M12.500 1.500c.8 3.700 6.500 6 6.500 12.300 0 4.800-3.200 8-7 8s-7-3.200-7-7.600c0-3 1.700-4.800 2.800-6.700.5 1.700 1.200 2.500 2.200 3 .3-3.500.6-6.500 2.500-9z" fill="#ff7a1a"/><path d="M12.200 11c.5 2 2.900 3 2.900 5.900 0 2.300-1.400 3.900-3.100 3.900s-3.100-1.500-3.100-3.600c0-2.500 2.400-3.700 3.300-6.200z" fill="#ffd84a"/>',
    ampul: '<path d="M12 1.800a7.400 7.400 0 0 0-4.300 13.400c.7.500 1 1.200 1 2v.4h6.600v-.4c0-.8.3-1.500 1-2A7.400 7.400 0 0 0 12 1.800z" fill="#ffe066"/><path d="M9.500 6.200a4.400 4.400 0 0 0-2 3.700" stroke="#fff" stroke-width="1.700" fill="none" stroke-linecap="round"/><rect x="8.700" y="18.400" width="6.600" height="1.900" rx=".95" fill="#e8edf8"/><rect x="9.700" y="21" width="4.600" height="1.700" rx=".85" fill="#e8edf8"/>',
    kanca: '<rect x="2.500" y="2.200" width="19" height="4.400" rx="1.800" fill="#ffd34d"/><path d="M6 2.400l3 4M11 2.400l3 4M16 2.400l3 4" stroke="#26324f" stroke-width="1.700"/><path d="M12 6.600v5" stroke="#fff" stroke-width="2.200"/><circle cx="12" cy="12.300" r="1.900" fill="#fff"/><path d="M12 14v2.200c2.600.2 3.600 1.500 3.300 3.200-.3 1.700-1.700 2.700-3.500 2.700-1.900 0-3.300-1.200-3.400-3" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>',
    peron: '<rect x="3" y="2.600" width="18" height="18.800" rx="4.600" fill="#fff"/><rect x="5.200" y="4.800" width="13.600" height="14.400" rx="3" fill="#2f78ea"/><path d="M12 8v8M8 12h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    yeniden: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400" stroke="#3a62b8" stroke-width="3.200" fill="none" stroke-linecap="round"/><path d="M19.800 2.200v5.600h-5.600z" fill="#3a62b8"/>',
    ev: '<path d="M12 2.600L2.300 11h2.600v9a1.600 1.600 0 0 0 1.600 1.600h11a1.600 1.600 0 0 0 1.600-1.600v-9h2.600z" fill="#3a8dff"/><rect x="9.600" y="13.400" width="4.800" height="8.200" rx="1.200" fill="#fff"/>',
    geri: '<path d="M14.800 4.800L7.600 12l7.200 7.200" stroke="#3a62b8" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    harita: '<path d="M2.500 5.600l6-2.600v15.400l-6 2.600z" fill="#5fd07a"/><path d="M8.500 3l7 2.600V21l-7-2.600z" fill="#8fe3a2"/><path d="M15.500 5.600l6-2.600v15.400l-6 2.600z" fill="#5fd07a"/><path d="M12 6.200a3.900 3.900 0 0 0-3.900 3.900c0 2.900 3.900 6.700 3.900 6.700s3.900-3.800 3.900-6.700A3.900 3.900 0 0 0 12 6.200z" fill="#ff4d5e"/><circle cx="12" cy="10.100" r="1.500" fill="#fff"/>',
    hediye: '<rect x="3" y="10.200" width="18" height="11.400" rx="2.200" fill="#ff5d73"/><rect x="2" y="6.800" width="20" height="5" rx="1.800" fill="#ff8093"/><rect x="10" y="6.800" width="4" height="14.800" fill="#ffd84a"/><path d="M12 6.800C9 6.800 6.200 5.600 6.800 3.500 7.500 1.300 11 2.200 12 6.800zM12 6.800c3 0 5.800-1.200 5.200-3.300C16.500 1.300 13 2.200 12 6.800z" fill="#ffc21a"/>',
    ayar: '<path d="M10.200 1.800h3.600l.6 2.800 1.900.8 2.400-1.600 2.500 2.500-1.600 2.400.8 1.900 2.800.6v3.600l-2.800.6-.8 1.900 1.600 2.400-2.500 2.500-2.400-1.600-1.900.8-.6 2.800h-3.600l-.6-2.800-1.900-.8-2.400 1.600-2.500-2.500 1.600-2.400-.8-1.900-2.800-.6v-3.600l2.800-.6.800-1.900-1.600-2.400 2.500-2.500 2.400 1.600 1.900-.8z" fill="#8a97b8"/><circle cx="12" cy="13" r="0" /><circle cx="12" cy="12.900" r="3.900" fill="#fff"/>',
    oyunlar: '<rect x="2.400" y="2.400" width="8.600" height="8.600" rx="2.600" fill="#3a8dff"/><rect x="13" y="2.400" width="8.600" height="8.600" rx="2.600" fill="#ffb020"/><rect x="2.400" y="13" width="8.600" height="8.600" rx="2.600" fill="#36c558"/><rect x="13" y="13" width="8.600" height="8.600" rx="2.600" fill="#ff5d73"/>',
    oynat: '<path d="M6.500 3.600c0-1.300 1.400-2.100 2.500-1.500l11.600 7.700c1.200.8 1.200 2.400 0 3.200L9 20.700c-1.100.7-2.500-.1-2.500-1.400z" fill="#fff"/>',
    video: '<rect x="1.600" y="4.400" width="20.800" height="15.200" rx="4" fill="#fff"/><path d="M9.600 8.200v7.600l6.200-3.800z" fill="#2fae4f"/>',
    kilit: '<path d="M7 10V7.400a5 5 0 0 1 10 0V10" stroke="#fff" stroke-width="2.600" fill="none"/><rect x="4.600" y="9.600" width="14.800" height="11.600" rx="3.400" fill="#fff"/><circle cx="12" cy="14.600" r="1.900" fill="#7fb4e8"/>',
    insan: '<circle cx="12" cy="7.200" r="4.600" fill="#ffd9b8"/><path d="M12 2.200a5 5 0 0 0-5 5c1.600 0 3-.6 4-1.800 1.300 1.400 3.300 1.900 6 1.800a5 5 0 0 0-5-5z" fill="#6b4423"/><path d="M4 21c0-5 3.500-8 8-8s8 3 8 8z" fill="#3a8dff"/>',
    kapat: '<path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>', arti: '<path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="4.400" stroke-linecap="round"/>',
    ses: '<path d="M3 9.200h4l5.400-4.600v14.800L7 14.800H3z" fill="#3a8dff"/><path d="M15.500 8.600a4.800 4.800 0 0 1 0 6.800M18 5.800a8.600 8.600 0 0 1 0 12.400" stroke="#3a8dff" stroke-width="2.300" fill="none" stroke-linecap="round"/>', muzik: '<path d="M9 18.200V5.400l11-2.600v12.800" stroke="#9a62f0" stroke-width="2.600" fill="none"/><ellipse cx="6.300" cy="18.400" rx="3.500" ry="2.800" fill="#9a62f0"/><ellipse cx="17.300" cy="15.800" rx="3.500" ry="2.800" fill="#9a62f0"/>',
    titre: '<rect x="7.600" y="3" width="8.800" height="18" rx="2.400" fill="#ffa41c"/><rect x="9.300" y="5.400" width="5.400" height="11.400" rx=".8" fill="#fff"/><path d="M4.600 7.600l-1.900 2.200 1.900 2.200-1.900 2.200 1.900 2.200M19.400 7.600l1.900 2.200-1.900 2.200 1.900 2.200-1.900 2.200" stroke="#ffa41c" stroke-width="1.900" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    dunya: '<circle cx="12" cy="12" r="9.600" fill="#58b8ff"/><path d="M4 9c2.500-1 4 .4 5.500 0S11 5.800 13 5.500s3-1.700 1.500-3A9.600 9.600 0 0 0 4 9zM13 21.500c.4-2-1.500-2.500-1-4.500s3.500-2.500 5.500-2 3 .2 3.600-.5A9.600 9.600 0 0 1 13 21.500z" fill="#4cc963"/>',
    soru: '<circle cx="12" cy="12" r="9.800" fill="#36c558"/><path d="M8.900 9.300a3.200 3.200 0 1 1 4.700 2.800c-1 .6-1.600 1.200-1.600 2.400" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.700" r="1.600" fill="#fff"/>', paylas: '<path d="M7 12.200l10-5.400M7 11.800l10 5.400" stroke="#ff7aa8" stroke-width="2.600"/><circle cx="5.800" cy="12" r="3.700" fill="#ff5d8f"/><circle cx="18" cy="5.800" r="3.700" fill="#ff5d8f"/><circle cx="18" cy="18.200" r="3.700" fill="#ff5d8f"/>',
    yazi: '<rect x="4" y="2.400" width="16" height="19.200" rx="3" fill="#8a97b8"/><path d="M8 7.600h8M8 11.600h8M8 15.600h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'
  };
  const ik = (ad, b) => `<svg width="${b || 24}" height="${b || 24}" viewBox="0 0 24 24">${IK[ad]}</svg>`;
  const yildizSvg = (dolu, b) => `<svg width="${b}" height="${b}" viewBox="0 0 24 24"><path d="${yol.yildiz}" fill="${dolu ? "#c97a06" : "#aab6d0"}" transform="translate(0 1.200)"/><path d="${yol.yildiz}" fill="${dolu ? "#ffc52e" : "#d3dbeb"}"/>${dolu ? '<path d="M12 4.600l1.900 4.300 4.200.6" stroke="#ffe89a" stroke-width="1.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ""}</svg>`;

  /* ========== YARDIMCI ========== */
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("goster"); clearTimeout(t._z); t._z = setTimeout(() => t.classList.remove("goster"), 1900); }
  function duyuru(m) { const d = $("#duyuru"); d.textContent = m; d.dataset.y = m; d.classList.remove("goster"); void d.offsetWidth; d.classList.add("goster"); }
  let aktif = "ana";
  function ekran(ad) { aktif = ad; document.querySelectorAll(".kat").forEach((e) => e.classList.toggle("acik", e.id === ad)); }
  function git(ad) { if (aktif === "ana" && ad !== "ana") history.pushState({ e: ad }, ""); ekran(ad); }
  function pencere(baslik, ic, o) { o = o || {}; $("#pencere").innerHTML = `<div class="serit ${o.renk || ""}">${baslik}</div>${o.kapat ? `<button class="xKapat" id="xk">${ik("kapat", 20)}</button>` : ""}<div class="ic">${ic}</div>`; $("#pencere").style.animation = "none"; void $("#pencere").offsetWidth; $("#pencere").style.animation = ""; $("#perde").classList.add("acik"); if (aktif === "ana" && !(history.state && history.state.p)) history.pushState({ p: 1 }, ""); if (o.kapat) $("#xk").onclick = () => { Ses.cal("dokun"); if (o.geri) o.geri(); else pencereKapat(); }; }
  function pencereKapat() { if (!pencereAcik()) return; $("#perde").classList.remove("acik"); if (aktif === "ana" && history.state && history.state.p) history.back(); }
  const pencereAcik = () => $("#perde").classList.contains("acik");
  function gunYazi(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function konfeti() { const r = ["#ffc21a", "#19c3be", "#f2404b", "#4cc24a", "#3a7bff", "#a65bea", "#fff"]; for (let i = 0; i < 64; i++) { const k = document.createElement("div"); k.className = "konfeti"; k.style.cssText = `left:${Math.random() * 100}vw;background:${r[i % r.length]};animation-duration:${1.5 + Math.random() * 1.5}s;animation-delay:${Math.random() * 0.45}s;border-radius:${Math.random() < 0.4 ? "50%" : "3px"};--kx:${(Math.random() - 0.5) * 120}px`; document.body.appendChild(k); setTimeout(() => k.remove(), 3500); } }
  function jetonUcur(kimden) { if (!kimden) return; const h = $("#jeton").getBoundingClientRect(), a = kimden.getBoundingClientRect(); for (let i = 0; i < 7; i++) { const j = document.createElement("div"); j.className = "ucan"; j.innerHTML = ik("jeton", 26); const x = a.left + a.width / 2 - 13 + (Math.random() - 0.5) * 60, y = a.top + a.height / 2 - 13 + (Math.random() - 0.5) * 30; j.style.left = x + "px"; j.style.top = y + "px"; document.body.appendChild(j); setTimeout(() => { j.style.transform = `translate(${h.left + 8 - x}px,${h.top + 4 - y}px) scale(.7)`; j.style.opacity = "0"; }, 30 + i * 55); setTimeout(() => j.remove(), 900 + i * 55); } }
  const tus = (s, fn) => { const e = typeof s === "string" ? $(s) : s; if (e) e.onclick = (o) => { Ses.hazirla(); Ses.cal("dokun"); fn(o); }; };

  /* ========== REKLAM KAPILARI ========== */
  const videoVar = () => !!(window.odulluHazir && window.odulluHazir());
  const ortu = (b) => $("#ortu").classList.toggle("acik", b); // reklam açılırken arkadaki düğmelere basılmasın
  function videoIzle(ver, olmadi) { if (!videoVar()) { toast(T("reklamYok")); olmadi && olmadi(); return; } ortu(true); Ses.sustur(true); Sahne.duraklat(true); const bit = (f) => () => { ortu(false); Ses.sustur(false); Sahne.duraklat(false); f && f(); }; window.reklamOdul(bit(ver), bit(olmadi)); }
  function gecisReklam(devam, n) { ortu(true); window.reklamGecis(() => { ortu(false); devam(); }, n); }
  function bedavaKalan() { const g = gunYazi(); if (K.bedava.gun !== g) K.bedava = { gun: g, n: 0 }; return BEDAVA_GUNLUK - K.bedava.n; }
  function bedavaJeton() { if (bedavaKalan() <= 0) return toast(T("reklamYok")); videoIzle(() => { K.bedava.n++; K.jeton += BEDAVA_JETON; kaydet(); Ses.cal("jeton"); ustYaz(); anaYaz(); toast("+" + BEDAVA_JETON); }); }
  // Güçlendirici: önce eşya, sonra jeton; ikisi de yoksa video karşılığı bir tane
  function ode(tur, olunca) {
    if (K.esya[tur] > 0) { K.esya[tur]--; kaydet(); olunca(); return; }
    if (K.jeton >= FIYAT[tur]) { K.jeton -= FIYAT[tur]; kaydet(); olunca(); return; }
    if (!videoVar()) return toast(T("jetonYok"));
    pencere(T(tur), `<p>${T("jetonYok")}</p><button class="btn" id="vEt">${ik("video", 28)} +1 ${T(tur)}</button>`, { kapat: true }); tus("#vEt", () => { pencereKapat(); videoIzle(() => { ustYaz(); olunca(); }); });
  }

  /* ========== BÖLÜMLER ========== */
  const OGRETICI = {
    1: { sat: 4, sut: 4, araclar: [{ yon: "R", hucreler: [[1, 1], [1, 0]] }, { yon: "U", hucreler: [[2, 1], [3, 1]] }, { yon: "D", hucreler: [[1, 3], [0, 3]] }] },
    2: { sat: 5, sut: 4, araclar: [{ yon: "L", hucreler: [[2, 0], [2, 1]] }, { yon: "U", hucreler: [[3, 0], [4, 0]] }, { yon: "R", hucreler: [[0, 3], [0, 2]] }, { yon: "D", hucreler: [[1, 2]] }, { yon: "L", hucreler: [[3, 2], [3, 3]] }] }
  };
  function bolumYukle(n) { let p; if (OGRETICI[n]) { p = JSON.parse(JSON.stringify(OGRETICI[n])); p.araclar.forEach((a, i) => (a.id = i)); } else { const b = Uretici.bolum(n); p = { sat: b.sat, sut: b.sut, araclar: b.araclar }; } return Object.assign(p, Uretici.durakKur(n, p)); }
  const tema = (n) => Math.floor((n - 1) / 10) % 7;

  /* ========== OYUN ========== */
  let O = null, tur = 0;
  function bolumBaslat(n) {
    demoDur(); pencereKapat(); document.querySelectorAll(".konfeti").forEach((k) => k.remove()); const b = bolumYukle(n), yeni = tema(n) !== (O ? tema(O.n) : -1); tur++;
    O = { n, tur, sat: b.sat, sut: b.sut, kalan: b.araclar.slice(), kuyruk: b.kuyruk.slice(), toplam: b.kuyruk.length, peron: new Array(b.peron).fill(null), siraNo: 0, mesgul: false, bitti: false, cekici: false, carpma: 0, zorluk: b.zorluk || 0, seriKalk: 0, video: false, devamVideo: false };
    if (aktif !== "oyun") git("oyun"); boyutla();
    Sahne.kur({ sat: b.sat, sut: b.sut, araclar: b.araclar, peron: b.peron, reklamliPeron: videoVar() && n >= 5, tema: tema(n), tohum: n }); Sahne.kuyrukKur(O.kuyruk);
    ustYaz(); yolcuYaz(); const s = $("#sevHap"); s.className = "sevHap" + (O.zorluk === 2 ? " cokzor" : O.zorluk === 1 ? " zor" : ""); s.innerHTML = `${T("seviye")} ${n}${O.zorluk ? `<b>${T(O.zorluk === 2 ? "cokZor" : "zor")}</b>` : ""}`;
    const gizliVar = b.araclar.some((a) => a.gizli); yardim(n === 1 ? T("ogr1") : n === 2 ? T("ogr2") : n === 3 ? T("ogr3") : gizliVar && n < 25 ? T("ogr4") : "");
    if (n === 1) { const ilk = serbest()[0]; if (ilk) setTimeout(() => O && O.n === 1 && !O.carpma && O.kalan.includes(ilk) && Sahne.ipucu(ilk.id, true), 650); }
    if (yeni && n > 1 && (n - 1) % 10 === 0 && n === K.bolum) duyuru(T("tema")[tema(n)]); else if (O.zorluk) duyuru(T(O.zorluk === 2 ? "cokZor" : "zor"));
  }
  function yardim(m) { const y = $("#yardim"); y.textContent = m; y.classList.toggle("goster", !!m); }
  const serbest = () => O.kalan.filter((a) => !Uretici.engel(a, O.kalan, O.sat, O.sut));
  const bosPeron = () => O.peron.indexOf(null);
  function gizliAc() { for (const a of O.kalan) if (a.gizli && !Uretici.engel(a, O.kalan, O.sat, O.sut)) { a.gizli = false; Sahne.ac(a.id); Ses.cal("ac"); } }

  function dokun(ne, id) {
    if (!O || O.bitti || pencereAcik()) return; Ses.hazirla();
    if (ne === "reklamliPeron") return peronVideo();
    const a = O.kalan.find((x) => x.id === id); if (!a) return; if (O.cekici) return cekiciKullan(a);
    const e = Uretici.engel(a, O.kalan, O.sat, O.sut);
    if (e) { O.carpma++; Sahne.carp(id, e.id, e.mesafe, () => { Ses.cal("carp"); titre([40, 30, 40]); }); return; }
    const i = bosPeron(); if (i < 0) { Sahne.sarsil(id); Ses.cal("dolu"); toast(T("peronDolu")); return; }
    gonder(a, i, "cikar"); if (O.n === 1) { yardim(O.kalan.length ? T("ogr1") : ""); const s = serbest()[0]; if (s) setTimeout(() => O && O.n === 1 && O.kalan.includes(s) && Sahne.ipucu(s.id, true), 500); }
  }
  function gonder(a, i, nasil) {
    const t = O.tur; O.kalan = O.kalan.filter((x) => x !== a); O.peron[i] = { id: a.id, renk: a.renk, kap: a.kap, dolu: 0, yolda: true, sira: Infinity }; Ses.cal("cik"); titre(15);
    Sahne[nasil](a.id, i, () => { if (!O || O.tur !== t) return; const p = O.peron[i]; p.yolda = false; p.sira = O.siraNo++; bindirBaslat(); }); setTimeout(() => O && O.tur === t && gizliAc(), 160);
  }
  /* --- biniş döngüsü --- */
  function bindirBaslat() { if (O && !O.mesgul) { O.mesgul = true; const t = O.tur; Sahne.bekle(0.12, () => O && O.tur === t && adim()); } }
  function adim() {
    if (!O) return; if (O.bitti) { O.mesgul = false; return; } const t = O.tur; if (!O.kuyruk.length) { O.mesgul = false; return kontrol(); }
    const i = Uretici.binecegi(O.peron, O.kuyruk[0]); if (i < 0) { O.mesgul = false; return kontrol(); }
    O.kuyruk.shift(); const p = O.peron[i]; p.dolu++; const son = p.dolu >= p.kap, no = p.dolu - 1; if (son) p.kalkiyor = true; /* dolan araç kalkacak: durak kilitlenmiş sayılmaz */ Ses.cal("bin", no);
    Sahne.bindir(i, () => { if (!O || O.tur !== t || !son) return; Ses.cal("kalk"); titre(20); Sahne.kalkis(i, () => { if (!O || O.tur !== t) return; if (O.peron[i] === p) O.peron[i] = null; bindirBaslat(); kontrol(); }); });
    yolcuYaz(); Sahne.bekle(0.1, () => O && O.tur === t && adim());
  }
  function kontrol() {
    if (!O || O.bitti) return; const t = O.tur;
    if (!O.kuyruk.length && !O.kalan.length && O.peron.every((p) => !p)) { O.bitti = true; return Sahne.bekle(0.45, () => O && O.tur === t && kazandi()); }
    if (O.mesgul) return;
    if (O.kuyruk.length && Uretici.binecegi(O.peron, O.kuyruk[0]) < 0 && O.peron.every((p) => p && !p.yolda && !p.kalkiyor)) { O.bitti = true; Sahne.kilitli(); Ses.cal("dolu"); Sahne.bekle(0.65, () => O && O.tur === t && kaybetti()); }
  }

  /* --- güçlendiriciler --- */
  function ustYaz() {
    $("#jeton").innerHTML = `${ik("jeton", 26)}<span>${K.jeton}</span>${videoVar() ? `<span class="arti">${ik("arti", 14)}</span>` : ""}`; if (!O) return;
    const g = (s, tur, simge) => { $(s).innerHTML = `${ik(simge, 34)}<span class="ad">${T(tur)}</span>${K.esya[tur] > 0 ? `<span class="sayac">${K.esya[tur]}</span>` : K.jeton >= FIYAT[tur] || !videoVar() ? `<span class="fiyat">${ik("jeton", 15)}${FIYAT[tur]}</span>` : `<span class="fiyat">${ik("video", 16)}</span>`}`; };
    g("#ipucuBtn", "ipucu", "ampul"); g("#cekiciBtn", "cekici", "kanca"); g("#peronBtn", "peron", "peron"); $("#cekiciBtn").classList.toggle("secili", O.cekici); $("#yenidenBtn").innerHTML = ik("yeniden", 28);
  }
  function yolcuYaz() { const y = $("#yolcuSay"); if (!O || !O.kuyruk.length) { y.style.display = "none"; return; } y.style.display = "inline-flex"; y.innerHTML = `${ik("insan", 18)}${O.kuyruk.length}`; const p = Sahne.ekranYeri("kuyruk"); y.style.left = Math.max(35, p[0]) + "px"; y.style.top = p[1] + 14 + 7 * (innerWidth / 390) + "px"; }
  function ipucu() {
    if (!O || O.bitti || O.cekici) return; if (Sahne.B.ipucu) return toast(T("ipucuVar")); if (bosPeron() < 0) return toast(T("peronDolu"));
    if (!serbest().length) return; ode("ipucu", () => { ustYaz(); const o = iyiHamle(); if (o) Sahne.ipucu(o.id, true); });
  }
  const iyiHamle = () => Uretici.enIyi(O.kalan, O.peron, O.kuyruk, O.sat, O.sut);
  function cekici() { if (!O || O.bitti) return; if (O.cekici) { O.cekici = false; Sahne.cekiciKipi(false); yardim(""); ustYaz(); return; } if (bosPeron() < 0) return toast(T("peronDolu")); const ac = () => { O.cekici = true; Sahne.ipucuSil(); Sahne.cekiciKipi(true); yardim(T("cekiciAc")); ustYaz(); }; if (K.esya.cekici > 0 || K.jeton >= FIYAT.cekici) ac(); else ode("cekici", () => { K.esya.cekici++; kaydet(); ac(); }); }
  function cekiciKullan(a) { const i = bosPeron(); O.cekici = false; Sahne.cekiciKipi(false); yardim(""); if (i < 0) { ustYaz(); return toast(T("peronDolu")); } ode("cekici", () => { ustYaz(); a.gizli = false; gonder(a, i, "cekici"); }); }
  function peronAc(devam) { if (O.peron.length >= MAKS_PERON) return; const i = Sahne.peronEkle(); if (i >= O.peron.length) O.peron.push(null); Ses.cal("ac"); if (devam) { O.bitti = false; pencereKapat(); bindirBaslat(); } ustYaz(); }
  function peronDugme() { if (!O || O.bitti) return; if (O.peron.length >= MAKS_PERON) return toast(T("enFazla", MAKS_PERON)); ode("peron", () => { peronAc(false); toast(T("yeniPeron")); }); }
  function peronVideo() { if (O.peron.length >= MAKS_PERON) return; videoIzle(() => { peronAc(false); toast(T("yeniPeron")); }); }

  /* --- sonuç --- */
  function kazandi() {
    const ilk = O.n >= K.bolum, yildiz = O.carpma === 0 ? 3 : O.carpma <= 2 ? 2 : 1, once = K.enIyi[O.n] || 0; K.seri = (K.seri || 0) + 1; K.enSeri = Math.max(K.enSeri || 0, K.seri);
    const bonus = Math.min(K.seri - 1, 5), kaz = ilk ? 10 + (yildiz === 3 ? 5 : 0) + bonus + O.zorluk * 10 : yildiz > once ? 5 * (yildiz - once) : 2; K.jeton += kaz; K.enIyi[O.n] = Math.max(once, yildiz); if (ilk) K.bolum = O.n + 1; kaydet(); Ses.cal("kazan"); titre(60); konfeti(); yolcuYaz();
    pencere(T("kazandin"), `<div class="yildizlar">${[0, 1, 2].map((i) => `<i>${yildizSvg(i < yildiz, i === 1 ? 84 : 66)}</i>`).join("")}</div><div class="kazanc" id="kz">${ik("jeton", 38)} +${kaz}</div><p>${ilk && bonus ? T("seriBonus", bonus) + "<br>" : ""}${yildiz < 3 ? T("ucYildiz") : ilk ? "" : T("eski")}</p>${videoVar() ? `<button class="btn turuncu" id="iki">${ik("video", 28)} ${T("iki")} +${kaz}</button>` : ""}<button class="btn" id="sonraki">${T("sonraki")}</button><button class="btn beyaz" id="evDon">${T("ev")}</button>`, { renk: "yesil" });
    for (let i = 0; i < yildiz; i++) setTimeout(() => Ses.cal("yildiz", i), 260 + i * 230); ustYaz();
    tus("#iki", () => videoIzle(() => { K.jeton += kaz; kaydet(); Ses.cal("jeton"); jetonUcur($("#kz")); if ($("#kz")) $("#kz").innerHTML = `${ik("jeton", 38)} +${kaz * 2}`; $("#iki") && $("#iki").remove(); ustYaz(); }));
    tus("#sonraki", () => { const n = O.n, s = ilk ? n + 1 : K.bolum; ortu(true); jetonUcur($("#kz")); setTimeout(() => gecisReklam(() => bolumBaslat(s), n), 330); }); tus("#evDon", () => { pencereKapat(); history.back(); });
    if (ilk && yildiz === 3 && [7, 22, 48].includes(O.n) && window.yorumIste) setTimeout(window.yorumIste, 1400);
  }
  function kaybetti() {
    Ses.cal("kaybet"); titre(200); const ek = O.peron.length < MAKS_PERON, v = videoVar() && !O.devamVideo, bedelsiz = K.esya.peron > 0;
    pencere(T("kilit"), `<p>${T("kilitAcik")}${K.seri > 1 ? `<br><b style="color:#ff7a1a">${T("seriKoru", K.seri)}</b>` : ""}</p>${ek && v ? `<button class="btn turuncu" id="dVideo">${ik("video", 28)} ${T("devamReklam")}</button>` : ""}${ek ? `<button class="btn" id="dJeton">${T("devamJeton")} ${bedelsiz ? `<small>${ik("peron", 24)}</small> 1` : `${ik("jeton", 24)} ${DEVAM_FIYAT}`}</button>` : ""}<button class="btn beyaz" id="tekrar">${T("tekrar")}</button>`, { renk: "kir" });
    tus("#dVideo", () => videoIzle(() => { O.devamVideo = true; peronAc(true); })); tus("#dJeton", () => { if (bedelsiz) K.esya.peron--; else if (K.jeton >= DEVAM_FIYAT) K.jeton -= DEVAM_FIYAT; else return toast(T("jetonYok")); kaydet(); peronAc(true); }); tus("#tekrar", () => { K.seri = 0; kaydet(); const n = O.n; gecisReklam(() => bolumBaslat(n), n); });
  }

  /* ========== GÜNLÜK HEDİYE ========== */
  function gunlukDurum() { const b = gunYazi(), d = gunYazi(new Date(Date.now() - 864e5)); if (K.gunluk.son === b) return { al: false, gun: K.gunluk.gun }; return { al: true, gun: K.gunluk.son === d ? (K.gunluk.gun % 7) + 1 : 1 }; }
  function gunlukPencere() {
    const d = gunlukDurum(), k = GUNLUK.map((o, i) => { const g = i + 1, s = d.al ? (g < d.gun ? "alindi" : g === d.gun ? "bugun" : "") : g <= d.gun ? "alindi" : ""; return `<div class="gun ${s} ${g === 7 ? "yedi" : ""}">${T("gun", g)}<b>${ik("jeton", 20)}${o.j}${o.ipucu ? ik("ampul", 20) : ""}${o.peron ? ik("peron", 20) : ""}${o.cekici ? ik("kanca", 20).replace(/#fff/g, "#8a97b8") : ""}</b></div>`; }).join("");
    pencere(T("hediye"), `<p>${T("hediyeAcik")}</p><div class="gunler">${k}</div>${d.al ? `<button class="btn" id="hAl">${T("hediyeAl")}</button>` : `<p>${T("yarin")}</p>`}`, { kapat: true });
    tus("#hAl", () => { const o = GUNLUK[d.gun - 1]; K.jeton += o.j; for (const t of ["ipucu", "cekici", "peron"]) if (o[t]) K.esya[t] += o[t]; K.gunluk = { son: gunYazi(), gun: d.gun }; kaydet(); Ses.cal("jeton"); konfeti(); pencereKapat(); anaYaz(); toast(T("hediyeAlindi", o.j)); });
  }

  /* ========== HARİTA ========== */
  function haritaAc() {
    const son = Math.ceil((K.bolum + 9) / 10) * 10, renk = [["#7bd46a", "#4fb84e"], ["#5fd4e8", "#2fa8cf"], ["#ffa9cb", "#ee77a6"], ["#ffb072", "#ee7d44"], ["#b5cdef", "#86a6d8"], ["#6a74c4", "#434c98"], ["#eec08a", "#cf9458"]]; let h = "";
    for (let b = 0; b * 10 < son; b++) { const t = b % 7; h += `<div class="bolge" style="background:linear-gradient(${renk[t][0]},${renk[t][1]})"><h2>${T("tema")[t]}</h2><div class="izgara">`; for (let n = b * 10 + 1; n <= b * 10 + 10; n++) { const y = K.enIyi[n] || 0, kl = n > K.bolum, s = n === K.bolum; h += `<button class="dur z${Uretici.zorluk(n)} ${kl ? "kilitli" : ""} ${s ? "simdi" : ""}" data-n="${n}" ${kl ? "disabled" : ""}>${kl ? ik("kilit", 24) : n}${s ? `<small>${T("sirada")}</small>` : kl ? "" : `<span class="yy">${[1, 2, 3].map((i) => yildizSvg(i <= y, 13)).join("")}</span>`}</button>`; } h += "</div></div>"; }
    $("#durakListe").innerHTML = h; $("#haritaBaslik").textContent = T("harita"); $("#haritaOzet").textContent = T("ozet", Object.values(K.enIyi).reduce((s, x) => s + x, 0), K.bolum - 1);
    document.querySelectorAll(".dur[data-n]").forEach((b) => tus(b, () => !b.disabled && bolumBaslat(+b.dataset.n))); git("harita"); const s = $(".dur.simdi"), l = $("#durakListe"); if (s) l.scrollTop = Math.max(0, s.offsetTop - l.clientHeight / 2 + 40);
  }

  /* ========== AYARLAR ========== */
  function ayarPencere() {
    const s = (i, ad, a, id) => `<div class="satir">${ik(i, 28)}<span class="ad">${ad}</span><button class="anahtar ${a ? "acik" : ""}" id="${id}"></button></div>`, l = (i, ad, id, sag) => `<button class="satir" id="${id}">${ik(i, 28)}<span class="ad">${ad}</span><span style="color:#8a97b8">${sag || "›"}</span></button>`;
    pencere(T("ayar"), s("ses", T("ses"), K.ses, "aS") + s("muzik", T("muzik"), K.muzik, "aM") + s("titre", T("titresim"), K.titresim, "aT") + l("dunya", T("dil"), "aD", Dil.hepsi[Dil.simdi].dilAdi + " ›") + l("soru", T("nasil"), "aN") + l("paylas", T("paylas"), "aP") + (window.gizlilikSecenegi && window.gizlilikSecenegi.gerekli ? l("yazi", Dil.simdi === "tr" ? "Gizlilik seçenekleri" : "Privacy choices", "aG") : "") + `<p style="font-size:13px;margin:12px 0 0">${T("ilerleme")}<br><a href="${GIZLILIK}${Dil.simdi === "tr" ? "" : "#en"}" target="_blank" rel="noopener" style="color:#3a8dff">${Dil.simdi === "tr" ? "Gizlilik" : "Privacy"}</a> · v${SURUM}</p>`, { kapat: true });
    tus("#aS", () => { K.ses = !K.ses; kaydet(); ayarPencere(); }); tus("#aM", () => { K.muzik = !K.muzik; kaydet(); ayarPencere(); }); tus("#aT", () => { K.titresim = !K.titresim; kaydet(); titre(40); ayarPencere(); }); tus("#aD", dilPencere); tus("#aN", nasilPencere); tus("#aP", paylas); tus("#aG", () => window.gizlilikSecenegi.ac());
  }
  function dilPencere() { pencere(T("dil"), `<div class="diller">${Dil.liste.map(([k, a]) => `<button data-d="${k}" class="${k === Dil.simdi ? "secili" : ""}">${a}</button>`).join("")}</div>`, { kapat: true, geri: ayarPencere }); document.querySelectorAll("[data-d]").forEach((b) => tus(b, () => { K.dil = b.dataset.d; kaydet(); Dil.sec(K.dil); anaYaz(); ustYaz(); ayarPencere(); })); }
  function nasilPencere() { pencere(T("nasil"), `<ul class="nasil">${T("nasilMetin").map((m, i) => `<li><i>${i + 1}</i><span>${m}</span></li>`).join("")}</ul><button class="btn" id="tm">${T("tamam")}</button>`, { kapat: true, geri: ayarPencere }); tus("#tm", ayarPencere); }
  async function paylas() { const m = T("paylasMetin", K.bolum) + " " + MAGAZA, P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share; try { if (P) await P.share({ text: m, dialogTitle: T("paylas") }); else if (navigator.share) await navigator.share({ text: m }); else { await navigator.clipboard.writeText(m); toast("✓"); } } catch (e) {} }
  function digerPencere() { pencere(T("diger"), window.digerUygulamalar("tv.dukkan.dolmusduragi"), { kapat: true }); }

  /* ========== ANA EKRAN: arkada kendi kendine oynayan küçük bir durak ========== */
  let demo = null;
  function demoBaslat() {
    demoDur(); const n = 4 + (K.bolum % 3), b = bolumYukle(n), d = (demo = { b, sira: b.cozum.slice(), per: new Array(b.peron).fill(null), k: b.kuyruk.slice(), g: 0, canli: true }); b.araclar.forEach((a) => (a.gizli = false)); boyutla(); Sahne.kur({ sat: b.sat, sut: b.sut, araclar: b.araclar, peron: b.peron, tema: tema(K.bolum), tohum: K.bolum + 3, demo: true }); Sahne.kuyrukKur(d.k);
    const bin = () => { if (!d.canli) return; if (!d.k.length) return Sahne.bekle(1.6, () => d.canli && demoBaslat()); const i = Uretici.binecegi(d.per, d.k[0]); if (i < 0) return Sahne.bekle(0.15, bin); d.k.shift(); const p = d.per[i]; p.dolu++; const son = p.dolu >= p.kap; Sahne.bindir(i, () => { if (d.canli && son) Sahne.kalkis(i, () => { d.per[i] = null; }); }); Sahne.bekle(0.17, bin); };
    const sur = () => { if (!d.canli) return; const i = d.per.indexOf(null), a = i >= 0 && d.sira.length && b.araclar.find((x) => x.id === d.sira[0]); if (a) { d.sira.shift(); d.per[i] = { renk: a.renk, kap: a.kap, dolu: 0, yolda: true, sira: Infinity }; Sahne.cikar(a.id, i, () => { if (d.per[i]) { d.per[i].yolda = false; d.per[i].sira = d.g++; } }); } Sahne.bekle(1.15, sur); };
    Sahne.bekle(1.2, sur); Sahne.bekle(1.6, bin);
  }
  function demoDur() { if (demo) demo.canli = false; demo = null; }
  function anaYaz() {
    for (const i of [1, 2]) { const l = $(".logo .l" + i); l.textContent = l.dataset.y = T("logo" + i); } const u = Math.max(T("logo1").length, T("logo2").length); document.querySelectorAll(".logo span").forEach((s) => (s.style.fontSize = u > 6 ? "min(15.5vw,74px)" : ""));
    $("#oyna").innerHTML = `${ik("oynat", 30)} ${T("oyna")} <small>${T("seviye")} ${K.bolum}</small>`; $("#anaJeton").innerHTML = `${ik("jeton", 26)}<span>${K.jeton}</span>${videoVar() ? `<span class="arti">${ik("arti", 14)}</span>` : ""}`; $("#anaSeri").innerHTML = `${ik("ates", 26)}<span>${K.seri || 0}</span>`;
    const kr = (id, i, ad, s) => { const uz = Math.max(...ad.split(/\s/).map((k) => k.length)); $(id).innerHTML = `${ik(i, 34)}<span${uz > 10 ? ` style="font-size:${Math.max(9.5, 12.5 - (uz - 10) * 0.8)}px"` : ""}>${ad}</span>${s ? `<span class="sayac">${s}</span>` : ""}`; }; kr("#haritaBtn", "harita", T("harita")); kr("#hediyeBtn", "hediye", T("hediye"), gunlukDurum().al ? "!" : ""); kr("#ayarBtn", "ayar", T("ayar")); kr("#digerBtn", "oyunlar", T("diger")); $("#evBtn").innerHTML = ik("ev", 28); $("#haritaGeri").innerHTML = ik("geri", 28);
  }
  function anaEkran() { O = null; ekran("ana"); yardim(""); anaYaz(); yolcuYaz(); demoBaslat(); }

  /* ========== BAĞLANTILAR ========== */
  function boyutla() { const a = $("#alan3"), g = a.clientWidth, y = a.clientHeight; if (!g || !y) return; if (aktif === "oyun") { Sahne.boyutla(g, y, { ust: 58 + $("#olcU").offsetHeight, alt: 104 + $("#olcA").offsetHeight }); return yolcuYaz(); }
    if (aktif !== "ana") return; const l = $(".logo").getBoundingClientRect().bottom, o = $("#oyna").offsetTop || y * 0.72; Sahne.boyutla(g, y, { ust: l + Math.min(95, (o - l) * 0.17), alt: y - o + 6 }); }
  tus("#oyna", () => bolumBaslat(K.bolum)); tus("#haritaBtn", haritaAc); tus("#hediyeBtn", gunlukPencere); tus("#ayarBtn", ayarPencere); tus("#digerBtn", digerPencere); tus("#evBtn", () => history.back()); tus("#haritaGeri", () => history.back()); tus("#yenidenBtn", () => { if (O && !pencereAcik()) bolumBaslat(O.n); }); tus("#ipucuBtn", ipucu); tus("#cekiciBtn", cekici); tus("#peronBtn", peronDugme); tus("#jeton", bedavaDugme); tus("#anaJeton", bedavaDugme);
  function bedavaDugme() { if (!videoVar() || (O && O.bitti)) return; pencere(T("bedava"), `<div class="kazanc">${ik("jeton", 44)} +${BEDAVA_JETON}</div><button class="btn turuncu" id="bV" ${bedavaKalan() <= 0 ? "disabled style='filter:grayscale(1)'" : ""}>${ik("video", 28)} ${T("bedava")} <small>${bedavaKalan()}/${BEDAVA_GUNLUK}</small></button>`, { kapat: true }); tus("#bV", () => { pencereKapat(); bedavaJeton(); }); }
  // Telefonun geri tuşu: önce pencereyi kapatır, sonra ana ekrana döner
  window.addEventListener("popstate", () => { const ev = aktif === "ana"; $("#perde").classList.remove("acik"); if (ev) anaYaz(); else anaEkran(); });
  window.addEventListener("resize", () => { clearTimeout(boyutla._z); boyutla._z = setTimeout(boyutla, 60); });
  document.addEventListener("visibilitychange", () => { Ses.sustur(document.hidden); Sahne.duraklat(document.hidden); }); window.addEventListener("odulluDegisti", () => { ustYaz(); if (aktif === "ana") anaYaz(); });
  window.addEventListener("pointerdown", () => Ses.hazirla(), { passive: true });

  try { Sahne.baslat($("#tuval")); } catch (e) { document.body.innerHTML = '<p style="padding:40px 24px;font-size:18px">3D (WebGL) is not available on this device.</p>'; throw e; }
  Sahne.dokunma(dokun); anaEkran(); document.fonts && document.fonts.ready.then(() => { if (aktif === "ana") anaYaz(); });
  if (gunlukDurum().al && K.gunluk.son) setTimeout(() => aktif === "ana" && !pencereAcik() && gunlukPencere(), 900);
  window.Oyun = { get O() { return O; }, get K() { return K; }, set K(v) { K = v; }, bolumBaslat, dokun, serbest: () => serbest(), iyiHamle, bolumYukle, haritaAc, gunlukPencere, ayarPencere, dilPencere, nasilPencere, digerPencere, kaydet, anaEkran, kazandi, kaybetti, peronAc };
})();
