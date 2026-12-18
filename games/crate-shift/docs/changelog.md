---
pageClass: timeline
---

# Değişiklikler

Crate Shift'teki değişiklikler, yeniden eskiye. Repo geneli değişiklikler için: [Değişiklikler](/changelog).

## Aralık 2026

### 18 Aralık · PR #5 · Dokümanlar

- Oyunun bütün süreç ve teknik dokümanları yazıldı: genel bakış, yol haritası, değişiklikler, sorunlar, tasarım, teknik yapı, bölümler ve kararlar.

### 18 Aralık · PR #4 · Duyarlı bölüm seçimi ve en iyi skorlar

- Bölüm seçimi haritalı kartlara geçti (taslak C): telefonda 2, tablette 3–4, masaüstünde 5 sütun. 1280×800 ekranda kaydırma yok.
- Her kartta en iyi skor yazıyla: "23 hamle · 4 itme".
- Başlıkta ilerleme çubuğu ve "3 / 10".
- Oyun ekranında "‹ Bölümler" butonu ve "En iyi" rozeti.
- Tarayıcının ve Android'in geri tuşu bölüm listesine döndürüyor.
- Bölüm listesinde "‹ Oyunlar" bağlantısı. Kurulu uygulamada gizli.
- Rekor kırılınca bölüm sonu panelinde "Yeni rekor" yazıyor.
- Bölüm sonu panelinde klavye odağı "Sonraki bölüm" butonuna gidiyor ([C9](/crate-shift/issues#c9)).
- Oyun alanı ve görünür duvar hesabı logic katmanına taşındı. Tahta ve kart önizlemeleri aynı kodu kullanıyor.

### 18 Aralık · PR #3 · Tuğla duvar ve tek adımlı kaydırma

- Duvarlar açık renkli ve tuğla desenli. Zeminden net ayrılıyor ([C5](/crate-shift/issues#c5)).
- Bir kaydırma artık tam bir adım. 24 piksel sonra adım atılıyor, parmak kalkana kadar gerisi yok sayılıyor ([C4](/crate-shift/issues#c4)).
- Kaydırma yönü hesabı ayrı bir fonksiyona alındı ve test edildi.

### 18 Aralık · PR #2 · Oynanabilir PWA

- Phaser ile tahta çizimi: cihaz çözünürlüğünde, hareket ve itme animasyonlu.
- Piksel adam ve çapraz takviyeli kasa, mor tema (taslak B).
- DOM arayüzü: bölüm seçimi, sayaçlar, geri al, baştan, bölüm sonu paneli.
- Kaydırma ve klavye kontrolleri.
- İlerleme kaydı (platform katmanı üzerinden) ve bölüm kilitleri.
- Türkçe ve İngilizce arayüz.
- PWA: manifest, otomatik üretilen ikonlar, offline için service worker.

### 18 Aralık · PR #1 · Oyun mantığı

- Bölüm formatı ve doğrulayan ayrıştırıcı.
- Saf reducer: hareket, itme, geri al, baştan. State JSON'a çevrilebilir.
- En az itmeyi bulan BFS çözücü, ölü kare budaması.
- 10 özgün bölüm. Her biri testte çözücüyle doğrulanıyor.
