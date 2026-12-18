# 0005 · VitePress ile doküman sitesi

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam

Repo ve her oyun için süreç ve teknik dokümanları tutmak istiyoruz. Dokümanlar modern görünmeli, tablo, diyagram, renkli kutu ve ikon desteklemeli. GitHub'da da okunabilmeli.

## Seçenekler

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| **VitePress** | Vite tabanlı (repo ile aynı), dosyaları yerinden okur, arama hazır | Bileşenler GitHub'da görünmez |
| Astro Starlight | Şık, knowledge-hub'da Astro tanıdık | Dokümanları kendi klasöründe istiyor |
| Sadece Markdown | Sıfır kurulum | Arama, menü ve tema yok |

## Karar

VitePress. Dokümanlar anlattıkları yerde durur (`docs/`, `games/<oyun>/docs/`), `rewrites` ile temiz adreslere çevrilir. Tema nötr gri, vurgu rengi mavi. Mermaid için eklenti yerine küçük bir bileşen yazıldı, çünkü eklenti eski Mermaid sürümüne bağlıydı ve tema renklerini kontrol etmek gerekiyordu.

## Sonuçlar

- Uyarı kutuları GitHub yazımıyla (`> [!TIP]`) yazılır: Hem GitHub hem site doğru gösterir.
- `StatGrid` ve `LinkCards` bileşenleri sadece sitede görünür. Asıl bilgi her zaman düz metin ve tabloda kalır.
- Dokümanlar Türkçe, dosya adları İngilizce.
