// Gerçek Android'de (öykünücü) oyun denemesi: açılış, dokunma, test reklamları
const { _android: android } = require('playwright'); const fs = require('fs'), { execSync } = require('child_process');
const PKG = 'tv.dukkan.dolmusduragi', C = 'cikti'; fs.mkdirSync(C, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms)), sh = (k) => { try { return execSync('adb ' + k, { maxBuffer: 6e7 }).toString(); } catch (e) { return 'HATA ' + e.message.slice(0, 300); } };
let n = 0; const rapor = []; const yaz = (...a) => { const s = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); console.log(s); rapor.push(s); fs.writeFileSync(C + '/rapor.txt', rapor.join('\n')); };
const cek = async (ad) => { execSync(`adb exec-out screencap -p > ${C}/${String(++n).padStart(2, '0')}_${ad}.png`); };
const kapat = async (ad) => { // reklamı kapat: "Close"/"X" düğmesini bul, yoksa geri tuşu
  for (let i = 0; i < 14; i++) {
    const ust = sh('shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"').trim(); if (!/AdActivity|ads/i.test(ust)) return yaz(ad, 'kapandı', i);
    sh('shell uiautomator dump /sdcard/u.xml'); const x = sh('shell cat /sdcard/u.xml'); const ds = [...x.matchAll(/<node[^>]*?(?:text|content-desc|resource-id)="([^"]*)"[^>]*?>/g)].map((m) => m[0]);
    const h = ds.find((d) => /(text|content-desc)="(Close|close|Interstitial close button|Skip|X|✕|×|Continue|Close ad|Dismiss)[^"]*"|resource-id="[^"]*(close|dismiss)[^"]*"/i.test(d) && /bounds=/.test(d));
    if (h) { const [, a, b, c, d] = h.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).map(Number); yaz(ad, 'dokun', (a + c) / 2, (b + d) / 2, h.slice(0, 160)); sh(`shell input tap ${(a + c) / 2} ${(b + d) / 2}`); } else if (i > 8) sh('shell input keyevent 4');
    await bekle(5000);
  }
  yaz(ad, 'KAPANMADI');
};
(async () => {
  const [d] = await android.devices(); yaz('cihaz', d.model(), sh('shell getprop ro.build.version.release').trim(), sh('shell wm size').trim());
  yaz('webview', (sh('shell dumpsys webviewupdate').match(/Current WebView package[^\n]*/) || [])[0] || '');
  sh('logcat -G 8M'); sh('logcat -c'); require('child_process').spawn('sh', ['-c', `adb logcat -b events -v time | grep --line-buffered -E 'am_kill|am_proc_died|am_crash|am_anr' > ${C}/olaylar.txt`], { detached: true, stdio: 'ignore' }).unref(); const t0 = Date.now(); yaz(sh(`shell am start -W -n ${PKG}/.MainActivity`).replace(/\n/g, ' ')); await bekle(9000); await cek('acilis');
  let s; for (let i = 0; i < 12 && !s; i++) { for (const x of d.webViews()) { if (x.pkg() !== PKG) continue; try { const p0 = await x.page(); for (const p of p0.context().pages()) if (/^https?:\/\/localhost/.test(p.url())) s = p; } catch (e) {} } if (!s) await bekle(2500); } if (!s) throw new Error('uygulama sayfası bulunamadı'); s.on('pageerror', (e) => yaz('SAYFA HATASI', e.message)); s.on('console', (m) => m.type() === 'error' && yaz('KONSOL', m.text().slice(0, 300)));
  const E = (f, a) => s.evaluate(f, a); sh('shell uiautomator dump /sdcard/u.xml'); const wb = (sh('shell cat /sdcard/u.xml').match(/class="android.webkit.WebView"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || [0, 0, 0, 0, 0]).slice(1).map(Number), webUst = wb[1]; yaz('web alanı', wb); yaz('ekran', await E(() => [innerWidth, innerHeight, devicePixelRatio, Dil.simdi || document.documentElement.lang, navigator.userAgent.match(/Chrome\/[\d.]+/)[0], [...document.fonts].map((f) => f.family + ':' + f.status).join(',')]));
  await E(() => { window.__o = []; for (const o of ['bannerAdLoaded','bannerAdFailedToLoad','bannerAdSizeChanged','bannerAdImpression']) Capacitor.Plugins.AdMob.addListener(o, (x) => __o.push([o, x])); });
  for (let i = 0; i < 6; i++) { await bekle(10000); yaz(i, await E(() => [getComputedStyle(document.documentElement).getPropertyValue('--reklam'), __o, odulluHazir()])); }
  await cek('60sn');
  await E(() => { __o = []; Capacitor.Plugins.AdMob.removeBanner().catch(() => {}); }); await bekle(1500);
  yaz('yeniden', await E(() => Promise.race([Capacitor.Plugins.AdMob.showBanner({ adId: 'ca-app-pub-5951496006096955/5821448408', adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0 }).then(() => 'tamam').catch((e) => String(e.message || e)), new Promise((r) => setTimeout(() => r('cevap yok'), 25000))]))); await bekle(15000); yaz('sonuç', await E(() => __o)); await cek('yeniden');
  const l = sh('logcat -d'); fs.writeFileSync(C + '/logcat.txt', l); yaz('çökme', (l.match(/FATAL EXCEPTION[\s\S]{0,400}?Process: [^\n]*/g) || []).map((x) => x.split('Process: ').pop().slice(0, 80)).join(' ; ') || 0, (l.match(/ANR in[^\n]*/g) || []).map((x) => x.slice(0, 140)).join(' ; ') || 0); yaz('konsol', (l.match(/Capacitor\/Console[^\n]*(?:Error|error)[^\n]*/g) || []).slice(0, 12)); yaz('bellek', (sh(`shell dumpsys meminfo ${PKG}`).match(/TOTAL PSS:[^\n]*|TOTAL\s+\d+[^\n]*/) || [])[0]); yaz('süre', Date.now() - t0);
  await d.close(); process.exit(0);
})().catch(async (e) => { yaz('TEST HATASI', e.stack.slice(0, 800)); try { await cek('hata'); fs.writeFileSync(C + '/logcat.txt', sh('logcat -d')); } catch (x) {} process.exit(1); });
