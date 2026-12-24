/* Dolmuş Durağı – bölüm üretici
   Her bölüm, bölüm numarasından türetilen sabit bir tohumla (seed) üretilir:
   aynı bölüm her açılışta aynı çıkar. Üretilen her bölümün çözülebilir olduğu
   "açgözlü çözücü" ile kontrol edilir: önü açık araçları çıkarmak başka hiçbir
   aracın önünü kapatmadığı için, açgözlü çözücü takılıyorsa bölüm gerçekten çözümsüzdür. */
(function (kok) {
  "use strict";

  const YON = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  const YONLER = ["U", "D", "L", "R"];
  const RENKLER = 6;

  function rastgele(tohum) { // mulberry32
    let a = tohum >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function boyutlar(n) {
    if (n <= 1) return { sat: 4, sut: 4, dolu: 0.6, derin: 2 };
    if (n <= 2) return { sat: 5, sut: 4, dolu: 0.65, derin: 2 };
    if (n <= 4) return { sat: 5, sut: 5, dolu: 0.7, derin: 3 };
    if (n <= 8) return { sat: 6, sut: 5, dolu: 0.72, derin: 3 };
    if (n <= 15) return { sat: 7, sut: 6, dolu: 0.75, derin: 4 };
    if (n <= 30) return { sat: 8, sut: 6, dolu: 0.78, derin: 5 };
    if (n <= 60) return { sat: 9, sut: 7, dolu: 0.8, derin: 6 };
    return { sat: 9, sut: 7, dolu: 0.85, derin: 7 };
  }

  // Aracın baş hücresinden kenara kadar olan yol
  function yol(arac, sat, sut) {
    const [dr, dc] = YON[arac.yon];
    let [r, c] = arac.hucreler[0];
    const y = [];
    r += dr; c += dc;
    while (r >= 0 && r < sat && c >= 0 && c < sut) { y.push([r, c]); r += dr; c += dc; }
    return y;
  }

  function izgara(araclar, sat, sut) {
    const g = Array.from({ length: sat }, () => new Array(sut).fill(-1));
    araclar.forEach((a) => a.hucreler.forEach(([r, c]) => (g[r][c] = a.id)));
    return g;
  }

  // Önü açık mı? Açıksa -1, kapalıysa [engel aracın id'si, engele kadar boş hücre sayısı]
  function engel(arac, araclar, sat, sut, g) {
    g = g || izgara(araclar, sat, sut);
    const y = yol(arac, sat, sut);
    for (let i = 0; i < y.length; i++) {
      const v = g[y[i][0]][y[i][1]];
      if (v !== -1 && v !== arac.id) return { id: v, mesafe: i };
    }
    return null;
  }

  // Açgözlü çözücü: tur sayısını (derinlik) ya da çözümsüzse -1 döndürür
  function coz(araclar, sat, sut) {
    let kalan = araclar.slice();
    let tur = 0;
    while (kalan.length) {
      const g = izgara(kalan, sat, sut);
      const serbest = kalan.filter((a) => !engel(a, kalan, sat, sut, g));
      if (!serbest.length) return { derinlik: -1, takilan: kalan };
      const ids = new Set(serbest.map((a) => a.id));
      kalan = kalan.filter((a) => !ids.has(a.id));
      tur++;
    }
    return { derinlik: tur, takilan: [] };
  }

  function dene(n, tohum) {
    const b = boyutlar(n);
    const rnd = rastgele(tohum);
    const g = Array.from({ length: b.sat }, () => new Array(b.sut).fill(false));
    let araclar = [];
    let dolu = 0, id = 0;
    const hedef = Math.floor(b.sat * b.sut * b.dolu);
    for (let deneme = 0; deneme < 600 && dolu < hedef; deneme++) {
      const yon = YONLER[Math.floor(rnd() * 4)];
      const x = rnd();
      const boy = x < 0.18 ? 1 : x < 0.78 ? 2 : 3;
      const r0 = Math.floor(rnd() * b.sat), c0 = Math.floor(rnd() * b.sut);
      const [dr, dc] = YON[yon];
      const hucreler = [];
      let uygun = true;
      for (let k = 0; k < boy; k++) {
        const r = r0 - dr * k, c = c0 - dc * k; // baş önde, gövde arkada
        if (r < 0 || r >= b.sat || c < 0 || c >= b.sut || g[r][c]) { uygun = false; break; }
        hucreler.push([r, c]);
      }
      if (!uygun) continue;
      const arac = { id: id++, yon, hucreler, renk: Math.floor(rnd() * RENKLER) };
      // Doğrudan karşı karşıya bakan iki aracı baştan engelle (kesin kilit)
      const gecici = araclar.concat([arac]);
      const e = engel(arac, gecici, b.sat, b.sut);
      if (e) {
        const karsi = gecici.find((a) => a.id === e.id);
        const e2 = engel(karsi, gecici, b.sat, b.sut);
        if (e2 && e2.id === arac.id) continue;
      }
      hucreler.forEach(([r, c]) => (g[r][c] = true));
      araclar.push(arac);
      dolu += boy;
    }
    // Çözümsüzse, takılan araçlardan rastgele çıkararak çözülebilir hale getir
    let s = coz(araclar, b.sat, b.sut);
    while (s.derinlik === -1) {
      const at = s.takilan[Math.floor(rnd() * s.takilan.length)];
      araclar = araclar.filter((a) => a.id !== at.id);
      s = coz(araclar, b.sat, b.sut);
    }
    araclar.forEach((a, i) => (a.id = i));
    return { sat: b.sat, sut: b.sut, araclar, derinlik: s.derinlik, hedefDerinlik: b.derin };
  }

  /* Zorluk ayarı: her bölüm için denenmiş bir tohum eki. Ekler, ortalama bir oyuncunun binlerce kez oynatıldığı
     benzetimle seçildi: normal bölümler rahat, "zor" ve "çok zor" bölümler gerçekten zor çıkar.
     400. bölümden sonra 201–400 arası bölümler aynalanıp yeniden boyanarak sürer; oyun hiç bitmez. */
  const SECIM = "000010002010028002117121D522414E50632A208E003J162ACA1P0O2780A84A9I1944B1M1N711D11204J10D784E0D0770066E54I6Bc48D31DC33409173HH36231031A44927066AH2200B150357365476773FF250119312M022591461104100303942B8538D40064349C2T726611632CI44G0421821D1763144063682EB25L21540229024811234176D432B53093L7D26001If938C6N4691GV38C0E263L023304B1C20380949412A6602ED9Q30398530204H574B322S2V480157EaL146472K1KH62355191HB3584E", SON = 400;
  const HARF = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let denemeEki = null; // yalnızca ayar aracı kullanır
  function tohumEki(n) { return denemeEki !== null ? denemeEki : n <= SECIM.length ? HARF.indexOf(SECIM[n - 1]) : 0; }
  function kaynak(n) { return n <= SON ? { n, tur: 0 } : { n: 201 + ((n - SON - 1) % 200), tur: Math.floor((n - SON - 1) / 200) + 1 }; }
  function bolum(m) {
    const { n, tur } = kaynak(m), ek = tohumEki(n);
    let en = null;
    for (let k = 0; k < 40; k++) {
      const d = dene(n, n * 7919 + k * 104729 + 17 + ek * 1000003);
      const puan = Math.min(d.derinlik, d.hedefDerinlik) * 1000 + d.araclar.length;
      if (!en || puan > en.puan) en = Object.assign(d, { puan });
      if (d.derinlik >= d.hedefDerinlik && d.araclar.length >= 3) break;
    }
    if (tur % 2) en.araclar.forEach((a) => { a.hucreler = a.hucreler.map(([r, c]) => [r, en.sut - 1 - c]); a.yon = { L: "R", R: "L" }[a.yon] || a.yon; });
    return en;
  }

  /* ---------------- DURAK: yolcu kuyruğu ve peronlar ----------------
     Kurallar (oyun ekranı da aynı motoru kullanır):
     - Otoparktan çıkan dolmuş boş bir perona girer.
     - Kuyruğun en önündeki yolcu, kendi renginde ve yeri olan, perona EN ÖNCE gelmiş dolmuşa biner.
     - Dolan dolmuş kalkar, peron boşalır.
     - Öndeki yolcuya uygun dolmuş yoksa yolcu bekler; bütün peronlar doluysa durak kilitlenir (kaybedilir).
     Kuyruk, geçerli bir çıkış sırasının oynanışı simüle edilerek üretilir: yani her durağın en az bir çözümü vardır. */
  const KAPASITE = { 1: 2, 2: 4, 3: 6 };
  // Her 5 durakta bir "zor", her 10 durakta bir "çok zor" durak: 0 normal, 1 zor, 2 çok zor
  function zorluk(n) { return n < 9 ? 0 : n % 10 === 0 ? 2 : n % 5 === 0 ? 1 : 0; }
  function durakAyari(n) {
    const z = zorluk(n);
    const renk = Math.min(6, (n <= 2 ? 2 : n <= 8 ? 3 : n <= 20 ? 4 : n <= 50 ? 5 : 6) + (z ? 1 : 0));
    const peron = n <= 3 ? 4 : 5;
    const pay = n <= 20 && z < 2 ? 1 : n > 20 && !z && n % 2 ? 1 : 0; // simülasyon 1 peron eksikle yapılırsa oyuncuya fazladan pay kalır
    return { renk, peron, pay };
  }
  // Rengini saklayan gri araçlar: 12. duraktan sonra bazı duraklarda; önü açılınca rengi görünür
  function gizliSec(n, araclar, sat, sut, ek) {
    if (n < 12 || (n % 4 !== 0 && n % 10 !== 0)) return;
    const rnd = rastgele(n * 4241 + 3 + ek * 99991), aday = araclar.filter((a) => engel(a, araclar, sat, sut));
    const adet = Math.min(aday.length, n < 30 ? 2 : n < 60 ? 3 : 4);
    for (let i = 0; i < adet; i++) aday.splice(Math.floor(rnd() * aday.length), 1)[0].gizli = true;
  }

  // Bir peron listesinde (gelis sırasına göre) yolcunun bineceği dolmuşun indeksi
  function binecegi(peronlar, renk) {
    let en = -1;
    peronlar.forEach((p, i) => {
      if (p && !p.yolda && p.renk === renk && p.dolu < p.kap && (en === -1 || p.sira < peronlar[en].sira)) en = i;
    });
    return en;
  }

  function durakKur(m, park) {
    const { n, tur } = kaynak(m), ek = tohumEki(n);
    const ayar = durakAyari(n);
    const rnd = rastgele(n * 31337 + 99 + ek * 7368787);
    const araclar = park.araclar;
    // Renkleri yeniden dağıt (her renk en az bir kez)
    const renkler = [];
    for (let i = 0; i < araclar.length; i++) renkler.push(i < ayar.renk ? i : Math.floor(rnd() * ayar.renk));
    for (let i = renkler.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [renkler[i], renkler[j]] = [renkler[j], renkler[i]]; }
    araclar.forEach((a, i) => { a.renk = (renkler[i] + tur) % (tur ? RENKLER : 99); a.kap = KAPASITE[a.hucreler.length] || 4; });

    // Rastgele ama geçerli bir çıkış sırası
    let kalan = araclar.slice();
    const sira = [];
    while (kalan.length) {
      const g = izgara(kalan, park.sat, park.sut);
      const serbest = kalan.filter((a) => !engel(a, kalan, park.sat, park.sut, g));
      const s = serbest[Math.floor(rnd() * serbest.length)];
      sira.push(s);
      kalan = kalan.filter((a) => a.id !== s.id);
    }

    // Bu sırayla oynanışı simüle edip kuyruğu üret
    const P = ayar.peron - ayar.pay;
    const peronlar = new Array(P).fill(null);
    let k = 0, gelis = 0;
    const kuyruk = [];
    const doldur = () => {
      for (let i = 0; i < P && k < sira.length; i++) {
        if (!peronlar[i]) { const a = sira[k++]; peronlar[i] = { id: a.id, renk: a.renk, kap: a.kap, dolu: 0, sira: gelis++ }; }
      }
    };
    doldur();
    while (peronlar.some((p) => p)) {
      const dolular = peronlar.filter((p) => p && p.dolu < p.kap);
      const secilen = dolular[Math.floor(rnd() * dolular.length)];
      const adet = 1 + Math.floor(rnd() * 3);
      for (let t = 0; t < adet; t++) {
        const i = binecegi(peronlar, secilen.renk);
        kuyruk.push(secilen.renk);
        peronlar[i].dolu++;
        if (peronlar[i].dolu >= peronlar[i].kap) { peronlar[i] = null; doldur(); }
        if (secilen.dolu >= secilen.kap || !peronlar.includes(secilen)) break;
      }
    }
    gizliSec(n, araclar, park.sat, park.sut, ek);
    return { kuyruk, peron: ayar.peron, renkSayisi: ayar.renk, zorluk: zorluk(n), cozum: sira.map((a) => a.id) };
  }

  /* ---------------- İPUCU: her serbest aracı deneyip oyunu sonuna kadar onlarca kez oynatır, en çok kazandıranı seçer ---------------- */
  function enIyi(kalan, peronlar, kuyruk, sat, sut, deneme) {
    const N = kalan.length, P = peronlar.length, g = new Int16Array(sat * sut).fill(-1); kalan.forEach((a, i) => a.hucreler.forEach(([r, c]) => (g[r * sut + c] = i)));
    const onu = kalan.map((a, i) => { const s = []; yol(a, sat, sut).forEach(([r, c]) => { const v = g[r * sut + c]; if (v >= 0 && v !== i && !s.includes(v)) s.push(v); }); return s; });
    const aday = []; onu.forEach((o, i) => { if (!o.length) aday.push(i); }); if (aday.length < 2) return kalan[aday[0]] || null;
    let s = (N * 7919 + kuyruk.length * 104729 + 7) >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const T = deneme || 36, kaz = aday.map(() => 0), uzak = aday.map(() => 0), say = new Int16Array(RENKLER), en = new Int32Array(RENKLER);
    for (let x = 0; x < aday.length; x++) for (let t = 0; t < T; t++) {
      const kal = new Uint8Array(N).fill(1), pr = [], pk = [], ps = []; let bos = 0, k = 0, no = 1000, n = N, ilk = aday[x]; peronlar.forEach((p) => { pr.push(p ? p.renk : -1); pk.push(p ? p.kap - p.dolu : 0); ps.push(p ? (p.sira === Infinity ? 999 : p.sira) : 0); if (!p) bos++; else if (p.kap <= p.dolu) { pr[pr.length - 1] = -1; bos++; } });
      const bin = () => { for (; k < kuyruk.length; k++) { let e = -1; for (let i = 0; i < P; i++) if (pr[i] === kuyruk[k] && (e < 0 || ps[i] < ps[e])) e = i; if (e < 0) return; if (--pk[e] === 0) { pr[e] = -1; bos++; } } };
      while (true) {
        if (!n) { kaz[x]++; break; } if (!bos) { uzak[x] += k; break; } let sec = ilk;
        if (sec < 0) { say.fill(0); for (let i = 0; i < P; i++) if (pr[i] >= 0) say[pr[i]] += pk[i]; en.fill(1e6); const son = Math.min(kuyruk.length, k + 16); for (let q = k; q < son; q++) { const c = kuyruk[q]; if (en[c] === 1e6 && --say[c] < 0) en[c] = q - k; }
          let ep = 1e9; const rast = r() < 0.08; for (let a = 0; a < N; a++) { if (!kal[a]) continue; let sb = true; for (const o of onu[a]) if (kal[o]) { sb = false; break; } if (!sb) continue; let p = rast ? r() : en[kalan[a].renk]; if (p === 1e6) { let ac = 0; for (let y = 0; y < N; y++) if (kal[y] && onu[y].includes(a)) ac++; p = 1e6 + 50 - ac; } p += r() * 0.5; if (p < ep) { ep = p; sec = a; } } }
        ilk = -1; kal[sec] = 0; n--; for (let i = 0; i < P; i++) if (pr[i] < 0) { pr[i] = kalan[sec].renk; pk[i] = kalan[sec].kap; ps[i] = no++; bos--; break; } bin();
      }
    }
    let iyi = 0; for (let x = 1; x < aday.length; x++) if (kaz[x] > kaz[iyi] || (kaz[x] === kaz[iyi] && uzak[x] > uzak[iyi])) iyi = x; return kalan[aday[iyi]];
  }

  const api = { enIyi, bolum, coz, engel, yol, boyutlar, YON, durakKur, binecegi, KAPASITE, zorluk, _ek: (e) => (denemeEki = e) };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else kok.Uretici = api;
})(this);
