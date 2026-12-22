---
pageClass: timeline
---

# Değişiklikler

Repo genelindeki değişiklikler, yeniden eskiye. Oyunlara özel değişiklikler kendi sayfalarındadır, örneğin [Crate Shift değişiklikleri](/crate-shift/changelog).

## Aralık 2026

### 22 Aralık · PR #16 · Platform katmanında müzik

- `Platform.audio.setMusic` eklendi: bir sesi arka planda döngüyle çalıyor, geçişleri yumuşatıyor. Ses hazır olunca ve tarayıcı izin verince kendiliğinden başlıyor.

### 22 Aralık · PR #15 · Crate Shift'te Three.js

- Crate Shift'in çizim katmanı Phaser yerine Three.js kullanıyor. Oyunun sıkıştırılmış JavaScript'i 430 KB'tan 174 KB'a indi.
- Oyun mantığı, arayüz ve platform katmanı değişmedi: çizimin ayrı bir katman olması bu geçişi mümkün kıldı.

### 22 Aralık · PR #10 · Platform katmanında ses

- `@web-games/core`: `Platform.audio` eklendi. Web sürümü Web Audio kullanıyor, sesi ilk dokunuşta açıyor ve arka planda durduruyor.
- `Platform.haptics` artık `success()` da sunuyor: hedefe ulaşma için iki vuruşlu titreşim.

### 19 Aralık · PR #7 · Vitest CSS dosyalarını okuyor

- Vitest artık `.css` dosyalarını işliyor. `?raw` ile import edilen bir CSS dosyası boş değil, içeriğiyle geliyor ([R8](/issues#r8)).

### 18 Aralık · PR #6 · Doküman sitesi düzeltmeleri

- "Son güncelleme" tarihi her tarayıcıda Türkçe yazılıyor ("18 Ara 2026").
- Sayfa altındaki "Önceki / Sonraki" kartlarında ikon, sayfa adıyla aynı satırda ([R7](/issues#r7)).

### 18 Aralık · PR #5 · Doküman sitesi

- VitePress ile doküman sitesi kuruldu: arama, açık ve koyu tema, Mermaid diyagramları, renkli uyarı kutuları.
- Dokümanlar anlattıkları yerin yanında duruyor: repo geneli `docs/`, her oyun `games/<oyun>/docs/` altında.
- Site oyunlarla aynı yerde yayınlanıyor: `/web-games/docs/`.
- Bu konuşmada yapılan bütün işler, sorunlar ve kararlar geriye dönük olarak yazıldı.
- `CLAUDE.md` dosyasına doküman kuralları eklendi: Her PR ilgili değişiklik ve sorun kayıtlarını günceller.

### 18 Aralık · PR #4 · Duyarlı bölüm seçimi

- Oyun koduna ek olarak, oyun alanı hesaplayan yardımcı fonksiyonlar logic katmanına taşındı. Ayrıntı: [Crate Shift değişiklikleri](/crate-shift/changelog).

### 18 Aralık · PR #3 · GitHub Actions güncellemesi

- Action sürümleri güncel ana sürümlere yükseltildi: `checkout` v7, `setup-node` v7, `configure-pages` v6, `upload-pages-artifact` v5, `deploy-pages` v5. Node 20 uyarıları kalktı.

### 18 Aralık · PR #2 · Yayın altyapısı

- `portal/` ana sayfası: bütün oyunları listeler.
- `scripts/build-site.mjs`: portal ve oyun build'lerini tek `site/` klasöründe birleştirir.
- `deploy.yml`: Her `main` merge'ünde siteyi GitHub Pages'e yayınlar.
- CI artık build de alıyor.

### 18 Aralık · PR #1 · Repo temeli

- npm workspaces monorepo: TypeScript, Vitest, ESLint, Prettier.
- GitHub Actions CI: lint, format, typecheck ve testler.
- `@web-games/core`: seed'li RNG, platform katmanı (kayıt, titreşim), ortak `Reducer` tipi.
- ESLint kuralı: Oyun mantığı (`logic/`) çizim kütüphanelerine ve tarayıcıya bağımlı olamaz.

### 18 Aralık · Repo oluşturuldu

- `halid-ali/web-games` public repo olarak açıldı.
