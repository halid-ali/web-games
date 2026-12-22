# 0003 · Saf oyun mantığı ve platform katmanı

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam

İlk oyunlar tek oyunculu, ama bazıları ileride çok oyunculu olabilir. Mağaza da bir ihtimal. İkisinin de sonradan büyük bir yeniden yazım gerektirmemesi isteniyor.

## Karar

1. **Oyun mantığı saf bir reducer:** `(state, action) => state`. State JSON'a çevrilebilir, rastgelelik seed'li RNG ile yapılır.
2. **Platforma göre değişen her şey** (kayıt, titreşim, ses) `@web-games/core` içindeki `Platform` arayüzünün arkasındadır. Oyunlar `localStorage` ya da `navigator` kullanmaz.
3. ESLint, `logic/` klasöründe Phaser, Three.js ve tarayıcı global'lerini yasaklar.

```mermaid
flowchart LR
  subgraph Bugün
    I1[Girdi] --> R1[reduce] --> S1[state] --> V1[Phaser]
  end
  subgraph İleride: çok oyunculu
    I2[İstemci girdisi] -- action --> SV[Sunucuda aynı reduce]
    SV -- state --> V2[İstemciler]
  end
```

## Sonuçlar

- Mantık, tarayıcı olmadan Vitest ile test edilir.
- Undo/redo neredeyse bedava: Önceki state'leri tutmak yeterli.
- Kayıt API'si async: Native depolama API'leri async olduğu için.
