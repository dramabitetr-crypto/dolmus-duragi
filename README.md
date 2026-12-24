# Dolmuş Durağı / Dolmus Jam

3 boyutlu, 14 dilli trafik ve renk eşleştirme bulmacası: her araç okunun gösterdiği yöne gider,
yolcular kendi renklerindeki araca biner. Bölümler otomatik üretilir; her biri çözülebilir ve
zorluğu benzetimle ayarlanmıştır (`www/uretici.js`).

| Dosya | Ne yapar |
|---|---|
| `www/oyun.js` | kurallar, ekranlar, jeton, hediye |
| `www/sahne.js` | 3B sahne ve hareketler |
| `www/model.js` | araç, yolcu, ağaç, ev modelleri (hepsi kodla çizilir) |
| `www/dil.js` | 14 dilin metinleri |
| `www/reklam.js` | AdMob: banner, bölüm arası, ödüllü video, Avrupa izin penceresi |
| `www/ses.js` | ses ve müzik (kodla üretilir, telifsiz) |
| `www/uretici.js` | bölüm üretici, zorluk ayarı, akıllı ipucu |

APK ve AAB her yüklemede GitHub Actions ile derlenip Releases sayfasına konur.
Üçüncü taraf: three.js (MIT), Baloo 2 yazı tipi (SIL OFL, `www/yazi`).
