# 0001 · Web önce: tek kod, PWA, mağaza için Capacitor

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam

Oyunlar tarayıcıda oynanmalı, ama iPhone ve Android'de de rahat çalışmalı. Mağazada yayınlamak ilk hedef değil, ama ileride bu yola girilirse zorluk çıkmamalı. Oyunlar 2D ve hafif 3D bulmaca ve aksiyon oyunları olacak.

## Seçenekler

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| **Web + PWA, sonra Capacitor** | Tek kod, link ile paylaşım, kurulum yok | Ağır 3D'de native'in gerisinde |
| Unity WebGL | Güçlü motor | Büyük dosya, mobil tarayıcıda yavaş açılış |
| Godot web export | Açık kaynak motor | iOS Safari'de sorunlar çıkabiliyor |
| Her platform için native | En iyi performans | Üç kat iş |

## Karar

Tek bir TypeScript + Vite kod tabanı. Oyunlar PWA olarak yayınlanır (ana ekrana ekleme, offline). Mağaza gerekirse aynı build Capacitor ile paketlenir.

## Sonuçlar

- Asset yolları göreli, dış CDN yok: Aynı build Pages'te ve Capacitor içinde çalışır.
- Her oyun ayrı uygulama: Mağazada her oyun ayrı bir uygulama olur.
- Apple, sadece web sitesini saran uygulamaları reddedebilir. Offline çalışma ve native özellikler (titreşim) bu riski azaltır.
