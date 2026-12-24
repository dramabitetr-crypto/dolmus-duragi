/* Reklam (AdMob)
   1) Alt banner: ekranın en altında durur; yüksekliği --reklam değişkenine yazılır, düğmeler o kadar yukarı kayar.
   2) Bölüm arası tam ekran reklam: ilk 4 bölümde hiç çıkmaz; sonra 2 bölümde bir ve en az 90 saniye arayla.
   3) Ödüllü video: yalnızca oyuncu isterse açılır (ek peron, ikiye katla, devam et, bedava jeton).
   Avrupa'da reklamdan önce Google'ın izin penceresi (UMP) gösterilir.
   Uygulama tarayıcıda açılırsa (eklenti yoksa) reklam olmadan çalışır. */
(function () {
  "use strict";
  const KIMLIK = {
    banner: "ca-app-pub-5951496006096955/5821448408",
    gecis: "ca-app-pub-5951496006096955/6404114366",
    odullu: "ca-app-pub-5951496006096955/4625525034"
  };
  const ILK_BOLUM = 4, BOLUM_ARASI = 2, SURE_MS = 90000;
  const P = (window.Capacitor && window.Capacitor.Plugins) || {}, AdMob = P.AdMob;
  let hazir = false, gecisYuklu = false, odulYuklu = false, sonTam = Date.now(), gecen = 0, odulBekle = 20000, acik = false;

  window.reklamGecis = (devam) => devam();
  window.odulluHazir = () => odulYuklu;
  window.reklamOdul = (ver, olmadi) => olmadi && olmadi();
  window.gizlilikSecenegi = { gerekli: false, ac() {} };
  // Play Store puan penceresi (Google ne zaman göstereceğine kendisi karar verir)
  window.yorumIste = () => { try { const r = P.InAppReview && P.InAppReview.requestReview(); r && r.catch && r.catch(() => {}); } catch (e) {} };
  if (!AdMob) return;

  function yukseklikAyarla(px) { document.documentElement.style.setProperty("--reklam", (px || 0) + "px"); window.dispatchEvent(new Event("resize")); }
  function odulDurum(b) { if (odulYuklu === b) return; odulYuklu = b; window.dispatchEvent(new Event("odulluDegisti")); }
  async function gecisHazirla() { if (!hazir || gecisYuklu) return; try { await AdMob.prepareInterstitial({ adId: KIMLIK.gecis, isTesting: false }); gecisYuklu = true; } catch (e) { gecisYuklu = false; setTimeout(gecisHazirla, 60000); } }
  async function odulHazirla() {
    if (!hazir || !KIMLIK.odullu || odulYuklu) return;
    try { await AdMob.prepareRewardVideoAd({ adId: KIMLIK.odullu, isTesting: false }); odulBekle = 20000; odulDurum(true); }
    catch (e) { odulDurum(false); setTimeout(odulHazirla, odulBekle); odulBekle = Math.min(odulBekle * 2, 320000); }
  }
  // Bir reklam ekranını açar; kapanınca ya da açılamazsa "son" yalnızca bir kez çalışır
  function goster(olaylar, ac, son) {
    let bitti = false; const d = []; acik = true;
    const bitir = () => { if (bitti) return; bitti = true; acik = false; sonTam = Date.now(); gecen = 0; d.forEach((p) => Promise.resolve(p).then((h) => h && h.remove && h.remove()).catch(() => {})); son(); };
    for (const [ad, f] of olaylar) d.push(AdMob.addListener(ad, () => { if (f) f(); else bitir(); }));
    try { const s = ac(); s && s.catch && s.catch(bitir); } catch (e) { bitir(); }
  }

  window.reklamGecis = function (devam, bolum) {
    gecen++; if (acik || !hazir || !gecisYuklu || (bolum || 99) <= ILK_BOLUM || gecen < BOLUM_ARASI || Date.now() - sonTam < SURE_MS) { devam(); return; }
    gecisYuklu = false; goster([["interstitialAdDismissed"], ["interstitialAdFailedToShow"]], () => AdMob.showInterstitial(), () => { devam(); gecisHazirla(); });
  };
  window.reklamOdul = function (ver, olmadi) {
    if (!odulYuklu || acik) { olmadi && olmadi(); return; }
    let kazandi = false; odulDurum(false);
    goster([["onRewardedVideoAdReward", () => (kazandi = true)], ["onRewardedVideoAdDismissed"], ["onRewardedVideoAdFailedToShow"]], () => AdMob.showRewardVideoAd().then(() => { kazandi = true; }), () => { setTimeout(() => { if (kazandi) ver(); else olmadi && olmadi(); }, 60); odulHazirla(); });
  };

  async function izinAl() {
    try {
      let b = await AdMob.requestConsentInfo();
      if (b.status === "REQUIRED" && b.isConsentFormAvailable) b = await AdMob.showConsentForm();
      if (b.privacyOptionsRequirementStatus === "REQUIRED") window.gizlilikSecenegi = { gerekli: true, ac: () => AdMob.showPrivacyOptionsForm().catch(() => {}) };
      return b.canRequestAds !== false;
    } catch (e) { return true; } // bağlantı yoksa Google zaten reklam göndermez
  }
  async function baslat() {
    if (!(await izinAl())) return;
    try {
      // Kumar, alkol, yetişkin içerikli reklamlar gelmesin diye üst sınır: "ebeveyn gözetimi"
      await AdMob.initialize({ initializeForTesting: false, maxAdContentRating: "ParentalGuidance" }); hazir = true;
      AdMob.addListener("bannerAdSizeChanged", (b) => yukseklikAyarla(b && b.height));
      AdMob.addListener("bannerAdFailedToLoad", () => yukseklikAyarla(0));
      AdMob.showBanner({ adId: KIMLIK.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: false }).catch(() => yukseklikAyarla(0));
      gecisHazirla(); odulHazirla();
    } catch (e) { yukseklikAyarla(0); }
  }
  if (document.readyState === "complete") baslat(); else window.addEventListener("load", baslat);
})();
