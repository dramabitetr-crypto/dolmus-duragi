/* Reklam (AdMob)
   1) Alt banner: ekranın en altında durur. Yüksekliği --reklam değişkenine
      yazılır; oyun ekranı o kadar kısalır, böylece reklam düğmeleri kapatmaz.
   2) Bölüm arası tam ekran reklam: "Sonraki durak"a basınca, 3. duraktan
      sonra her 3 durakta bir ve en az 2 dakika arayla gösterilir. Oyuncuyu
      bıktırmamak ve Google kurallarına uymak için sık gösterilmez.
   Uygulama tarayıcıda açılırsa (eklenti yoksa) reklam olmadan devam eder. */
(function () {
  const BANNER_ID = "ca-app-pub-5951496006096955/5821448408";
  const GECIS_ID = "ca-app-pub-5951496006096955/6404114366";
  const GECIS_ARALIK_DURAK = 3;
  const GECIS_ARALIK_MS = 120000;

  const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  let hazir = false, gecisYuklu = false, sonGecis = Date.now(), gecenDurak = 0;

  // Reklam yoksa doğrudan devam eden sürüm (tarayıcı / hata durumu)
  window.reklamGecis = function (devam) { devam(); };
  if (!AdMob) return;

  function yukseklikAyarla(px) {
    const kok = document.documentElement;
    kok.style.setProperty("--reklam", (px || 0) + "px");
    kok.classList.toggle("reklamli", px > 0);
    window.dispatchEvent(new Event("resize"));
  }

  async function gecisHazirla() {
    try { await AdMob.prepareInterstitial({ adId: GECIS_ID, isTesting: false }); gecisYuklu = true; }
    catch (e) { gecisYuklu = false; }
  }

  window.reklamGecis = function (devam) {
    gecenDurak++;
    const zamani = hazir && gecisYuklu && gecenDurak >= GECIS_ARALIK_DURAK && Date.now() - sonGecis >= GECIS_ARALIK_MS;
    if (!zamani) { devam(); return; }
    let bitti = false;
    const bitir = () => {
      if (bitti) return; bitti = true;
      gecenDurak = 0; sonGecis = Date.now(); gecisYuklu = false;
      devam(); gecisHazirla();
    };
    const d1 = AdMob.addListener("interstitialAdDismissed", () => { bitir(); temizle(); });
    const d2 = AdMob.addListener("interstitialAdFailedToShow", () => { bitir(); temizle(); });
    function temizle() { Promise.all([d1, d2]).then((l) => l.forEach((x) => x && x.remove && x.remove())); }
    AdMob.showInterstitial().catch(() => { bitir(); temizle(); });
  };

  async function baslat() {
    try {
      await AdMob.initialize({ initializeForTesting: false });
      hazir = true;
      AdMob.addListener("bannerAdSizeChanged", (b) => yukseklikAyarla(b && b.height));
      AdMob.addListener("bannerAdFailedToLoad", () => yukseklikAyarla(0));
      await AdMob.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: false });
    } catch (e) {
      yukseklikAyarla(0);
    }
    if (hazir) gecisHazirla();
  }

  if (document.readyState === "complete") baslat();
  else window.addEventListener("load", baslat);
})();
