/* Diğer uygulamalarımız
   Dükkan TV'nin Play Store'daki öbür uygulamalarını listeler. Üç uygulamada da
   aynı dosya durur; açık olan uygulama kendini listeden çıkarır.
   Yeni uygulama YAYINA GİRİNCE: aşağıdaki listeye bir satır, uygulama/ klasörüne
   bir simge ekle. (Kapalı testteki uygulama eklenmez: bağlantısı herkeste açılmaz.)
   "Tümünü gör" geliştirici sayfasını açar; orada yeni uygulamalar kendiliğinden çıkar.
   İnternetten hiçbir şey indirmez, hiçbir bilgi toplamaz. */
(function () {
  const LISTE = [
    { id: "tv.dukkan.dolmusduragi", ad: "Dolmuş Durağı", not: "Yolcuları doğru dolmuşa bindir, durağı boşalt", simge: "uygulama/dolmus-duragi.png" },
    { id: "tv.dukkan.akilvarmi", ad: "Akıl Var Mı?", not: "Ters köşe hikâyeli zekâ bulmacaları", simge: "uygulama/akil-var-mi.png" },
    { id: "tv.dukkan.borckaza", ad: "Ezan Vakti, Kaza, Borç Defteri", not: "Ezan vakitleri, zikirmatik, kaza ve borç takibi", simge: "uygulama/ezan-defteri.png" }
  ];
  const MAGAZA = "https://play.google.com/store/apps/details?id=";
  const TUMU = "https://play.google.com/store/apps/developer?id=D%C3%BCkkan+TV";

  const stil = document.createElement("style");
  stil.textContent = `
    .du-liste{text-align:left;margin:10px 0}
    .du-satir{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.1);color:inherit;text-decoration:none}
    .du-satir img{width:52px;height:52px;border-radius:13px;flex:none}
    .du-yazi{flex:1;min-width:0}
    .du-yazi b{display:block;font-size:16px;line-height:1.2;color:#222}
    .du-yazi span{display:block;font-size:13px;line-height:1.3;color:#5f5f66;margin-top:2px}
    .du-git{flex:none;background:#0B6B4F;color:#fff;font-weight:700;font-size:14px;border-radius:999px;padding:8px 14px}
    .du-tumu{display:block;text-align:center;padding:14px 0 6px;font-size:15px;font-weight:700;color:#0B6B4F;text-decoration:none}`;
  document.head.appendChild(stil);

  // buId: içinde bulunduğumuz uygulamanın kimliği (listede gösterilmez)
  window.digerUygulamalar = function (buId) {
    return `<div class="du-liste">${LISTE.filter((u) => u.id !== buId).map((u) =>
      `<a class="du-satir" href="${MAGAZA}${u.id}" target="_blank" rel="noopener"><img src="${u.simge}" alt=""><div class="du-yazi"><b>${u.ad}</b><span>${u.not}</span></div><div class="du-git">Aç</div></a>`
    ).join("")}<a class="du-tumu" href="${TUMU}" target="_blank" rel="noopener">Tümünü Play Store'da gör ›</a></div>`;
  };
})();
