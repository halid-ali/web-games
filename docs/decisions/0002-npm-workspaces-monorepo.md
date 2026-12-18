# 0002 · npm workspaces monorepo

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam

Birden fazla oyun aynı repoda olacak ve ortak kod paylaşacak. Makinede pnpm kurulu değildi.

## Seçenekler

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| **npm workspaces** | Node ile birlikte geliyor, ek kurulum yok | pnpm kadar hızlı değil |
| pnpm workspaces | Hızlı, disk tasarrufu | Ayrı kurulum gerekiyor |
| Oyun başına ayrı repo | Tam bağımsızlık | Ortak kod paylaşımı zor |

## Karar

npm workspaces. Paketler: `packages/*` ve `games/*`. Ortak paket kaynak koduyla tüketilir (`exports` doğrudan `src/index.ts`'e bakar), ayrı build adımı yok.

## Sonuçlar

- `npm install` tek komutla her şeyi kurar.
- Script'ler cross-platform (Node), işletim sistemine özel yol yok.
