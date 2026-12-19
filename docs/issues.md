# Sorunlar

Repo genelinde çıkan sorunlar: belirti, kök neden, çözüm ve ders. Oyunlara özel sorunlar kendi sayfalarındadır, örneğin [Crate Shift sorunları](/crate-shift/issues).

<StatGrid :items="[
  { label: 'Açık', value: 2, icon: 'alert-circle', tone: 'warning' },
  { label: 'Çözüldü', value: 6, icon: 'circle-check', tone: 'tip' },
]" />

| No | Sorun | Önem | Durum | Çözüm |
| --- | --- | --- | --- | --- |
| [R8](#r8) | Vitest'te CSS dosyası `?raw` ile boş geliyor | Orta | <Badge type="tip">Çözüldü</Badge> | PR #7 |
| [R7](#r7) | Doküman sitesinde tarih İngilizce, sayfa altı kartlarında ikon kayık | Düşük | <Badge type="tip">Çözüldü</Badge> | PR #6 |
| [R1](#r1) | Art arda bağlı PR, merge sırasında kapandı | Yüksek | <Badge type="tip">Çözüldü</Badge> | Branch geri açıldı, PR `main`'e yönlendirildi |
| [R2](#r2) | Uygulama içi tarayıcıda service worker kaydolmuyor | Orta | <Badge type="warning">Doğrulama bekliyor</Badge> | Gerçek cihazda test edilecek |
| [R3](#r3) | Deploy sonrası eski sürüm görünüyor | Düşük | <Badge type="info">Bilinen davranış</Badge> | Yenileme yeterli |
| [R4](#r4) | GitHub Actions Node 20 uyarıları | Düşük | <Badge type="tip">Çözüldü</Badge> | PR #3 |
| [R5](#r5) | ESLint, Node script'inde `URL` tanımıyor | Düşük | <Badge type="tip">Çözüldü</Badge> | PR #2 |
| [R6](#r6) | `npm ci` eski paket uyarıları | Düşük | <Badge type="warning">Açık</Badge> | Dış kaynaklı, izleniyor |

## R8 · Vitest'te CSS dosyası `?raw` ile boş geliyor {#r8}

**Tarih:** 19 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #7)

**Belirti:** Crate Shift'in tema testi `style.css` içinde renk kodu arıyordu. Dosyada renk olsa da test geçiyordu. Sebebi, okunan içeriğin boş string olmasıydı.

**Kök neden:** Vitest varsayılan olarak CSS dosyalarını işlemez ve boş string döndürür. Bu, `?raw` sorgusuyla yapılan importlarda da böyle. Vite'ta aynı import dosyanın içeriğini verir.

**Çözüm:** `vitest.config.ts` içine `css: { include: [/\.css(?:\?|$)/] }` eklendi. Desen modül kimliğindeki `?raw` sorgusunu da kapsıyor, sadece `/\.css$/` yetmedi. Test ayrıca dosyanın gerçekten okunduğunu kontrol ediyor: en az bir `var(--...)` bulunmalı.

> [!NOTE]
> **Ders:** "Hiçbir şey bulunamadı" diye geçen bir test, baktığı şeyin gerçekten orada olduğunu da kontrol etmeli. Yoksa boş girdiyle de yeşil yanar.

## R7 · Doküman sitesinde iki görsel kusur {#r7}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #6)

**Belirti:**

1. "Son güncelleme" tarihinde ay İngilizce çıkıyordu: "18 Dec 2026".
2. Sayfa altındaki "Önceki / Sonraki" kartlarında menü ikonu, sayfa adının üstünde ayrı bir satırdaydı.

**Kök neden:**

1. VitePress tarihi varsayılan olarak ziyaretçinin tarayıcı dilinde yazar. Site dili Türkçe olsa da test tarayıcısı İngilizceydi.
2. Kartlar menüdeki etiketleri (ikon + metin) aynen kullanıyor. VitePress SVG'leri blok öğe olarak gösterdiği için ikon kendi satırına düşüyordu.

**Çözüm:** `lastUpdated.formatOptions.forceLocale: true` ile tarih her zaman site dilinde yazılıyor. Kart başlığı flex yapıldı, ikon metinle aynı satırda.

> [!NOTE]
> İkisi de sadece yayındaki sitede fark edildi: Yerel testte tarih yoktu (git geçmişi gerekiyor) ve sayfa altı kartlarına bakılmamıştı. Görsel testlere sayfa altını da ekleyin.

## R1 · Art arda bağlı PR merge sırasında kapandı {#r1}

**Tarih:** 18 Aralık 2026 · **Önem:** Yüksek · **Durum:** Çözüldü

**Belirti:** PR #2, PR #1'in branch'i (`crate-shift-foundation`) üzerine açılmıştı. PR #1 `gh pr merge --delete-branch` ile merge edilince PR #2 `main`'e yönlendirilmek yerine **kapandı**.

**Kök neden (muhtemel, doğrulanmadı):** GitHub normalde, merge sonrası silinen bir branch'e bağlı açık PR'ları `main`'e yönlendirir. Burada merge ve branch silme `gh pr merge --delete-branch` ile aynı komutta yapıldı ve yönlendirme gerçekleşmeden PR kapandı.

**Çözüm:**

```bash
git push origin <PR #1 son commit'i>:refs/heads/crate-shift-foundation  # base branch'i geri aç
gh pr reopen 2
gh pr edit 2 --base main
git push origin --delete crate-shift-foundation
```

Kod kaybolmadı. CI tekrar geçti, PR #2 merge edildi.

> [!IMPORTANT]
> **Ders:** Art arda bağlı PR'larda alttaki PR'ı merge etmeden önce üstteki PR'ın base'ini `main`'e çevirin. Ya da alttaki PR'ı `--delete-branch` olmadan merge edin ve branch'i sonra silin.

## R2 · Uygulama içi tarayıcıda service worker kaydolmuyor {#r2}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Doğrulama bekliyor

**Belirti:** Claude uygulamasının tarayıcı panelinde `navigator.serviceWorker.register('./sw.js')` "An unknown error occurred when fetching the script" hatası veriyor.

**Kök neden:** Dosya doğru sunuluyor (200, `text/javascript`). Hata Python sunucusunda, Vite sunucusunda ve gerçek HTTPS sitede (GitHub Pages) aynı. Kodda değil, tarayıcı panelinde. Panel service worker'a izin vermiyor.

**Çözüm:** Kod değişikliği gerekmiyor. Offline çalışma ve ana ekrana ekleme gerçek bir telefonda doğrulanacak.

> [!NOTE]
> Bu sınır yüzünden uygulama içi tarayıcıda yapılan testler PWA özelliklerini kapsamıyor. Test planlarında bunu ayrıca belirtin.

## R3 · Deploy sonrası eski sürüm görünüyor {#r3}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Bilinen davranış

**Belirti:** Deploy bittiği hâlde tarayıcı eski sürümü gösterdi. `curl` ile çekilen HTML ise yeni sürümdü.

**Kök neden:** İki ayrı önbellek var:

1. GitHub Pages, HTML'i 10 dakikaya kadar önbellekte tutulabilir diye işaretliyor (`max-age=600`).
2. Telefona kurulu uygulamada service worker yeni sürümü arka planda indiriyor ve bir sonraki açılışta kullanıyor.

**Çözüm:** Sayfayı yenilemek ya da uygulamayı kapatıp açmak yeterli. İleride istenirse "Yeni sürüm hazır, yenile" bildirimi eklenebilir.

## R4 · GitHub Actions Node 20 uyarıları {#r4}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #3)

**Belirti:** Deploy logunda "Node.js 20 is deprecated" uyarıları vardı.

**Kök neden:** Kullanılan action'ların eski ana sürümleri Node 20 üzerinde çalışıyordu.

**Çözüm:** Bütün action'lar güncel ana sürümlere yükseltildi. Sürümler `gh api repos/<action>/releases/latest` ile kontrol edildi.

## R5 · ESLint, Node script'inde `URL` tanımıyor {#r5}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #2)

**Belirti:** `scripts/build-site.mjs` için `'URL' is not defined (no-undef)` hatası.

**Kök neden:** ESLint `.mjs` dosyalarını tarayıcı ya da Node ortamı tanımlanmadan denetliyordu.

**Çözüm:** `eslint.config.js` dosyasında `scripts/**/*.mjs` için Node global'leri (`URL`, `console`, `process`) tanımlandı.

## R6 · `npm ci` eski paket uyarıları {#r6}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Açık

**Belirti:** `npm warn deprecated glob@11.1.0` ve `deploy-pages` içinde `punycode` uyarısı.

**Kök neden:** İkisi de dolaylı bağımlılık. `glob` PWA araçlarından, `punycode` GitHub'ın kendi deploy action'ından geliyor.

**Çözüm:** Şimdilik yok. Paketler güncellendiğinde kendiliğinden kalkacak. Build ve deploy etkilenmiyor.
