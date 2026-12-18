# 0004 · GitHub Pages ve göreli yollar

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam

Oyunlar ücretsiz ve otomatik yayınlanmalı. Aynı build ileride Capacitor içinde de çalışmalı.

## Karar

- GitHub Pages, kaynak olarak GitHub Actions. Repo public, çünkü ücretsiz hesapta Pages sadece public repolarda çalışıyor.
- Oyunların Vite ayarında `base: './'`: Bütün yollar göreli.
- Doküman sitesi VitePress'in gerektirdiği mutlak yolu kullanır: `/web-games/docs/`.

## Sonuçlar

- Aynı oyun build'i `/web-games/crate-shift/` altında, yerel sunucuda ve Capacitor içinde değişiklik yapılmadan çalışır.
- Pages HTML'i 10 dakikaya kadar önbellekte tutabiliyor. Ayrıntı: [Sorunlar R3](/issues#r3).
