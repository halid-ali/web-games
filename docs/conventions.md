# Doküman kuralları

Bu sayfa dokümanların nerede durduğunu, ne zaman güncellendiğini ve nasıl yazıldığını anlatır.

## Doküman türleri

Repo geneli ve her oyun aynı yapıyı kullanır.

| Dosya | Repo geneli | Her oyun | İçerik |
| --- | --- | --- | --- |
| `index.md` | ✓ | ✓ | Genel bakış ve durum |
| `roadmap.md` | ✓ | ✓ | Sıradaki işler, açık kararlar |
| `changelog.md` | ✓ | ✓ | Her PR ile neler değişti |
| `issues.md` | ✓ | ✓ | Sorun, kök neden, çözüm, ders |
| `architecture.md` | ✓ | | Monorepo, katmanlar, yayın akışı |
| `decisions/` | ✓ | | Repo geneli karar kayıtları (ADR) |
| `decisions.md` | | ✓ | Oyuna özel kararlar, tek sayfa |
| `design.md` | | ✓ | Renkler, sprite'lar, seçilen taslaklar |
| `technical.md` | | ✓ | Kod yapısı, veri akışı, algoritmalar |
| `levels.md` | | bulmacalar | Bölüm listesi ve tasarım kuralları |
| `setup.md` | ✓ | | Kurulum ve komutlar |

Repo geneli dokümanlar `docs/`, oyun dokümanları `games/<oyun>/docs/` altında durur.

## Ne zaman güncellenir

```mermaid
flowchart LR
  PR[Her PR] --> CL[changelog.md<br/>her zaman]
  PR --> Q{Sorun çıktı mı?}
  Q -- evet --> IS[issues.md]
  PR --> K{Önemli karar var mı?}
  K -- evet --> DC[decisions]
  PR --> RM{Plan değişti mi?}
  RM -- evet --> RD[roadmap.md]
```

- **Her PR** ilgili `changelog.md` dosyasına bir giriş ekler.
- Geliştirme ya da test sırasında **bir sorun çıktıysa** `issues.md` dosyasına yazılır. Küçük olsa bile kök nedeni ve dersi varsa yazmaya değer.
- **Seçenekler arasında tercih yapıldıysa** karar kaydı eklenir.
- **Plan ya da öncelik değiştiyse** `roadmap.md` güncellenir.
- Sayılar (istatistik kartları, test sayısı) değiştiyse güncellenir.

## Yazım kuralları

- Dokümanlar **Türkçe**, teknik terimler İngilizce kalabilir. Dosya adları İngilizce.
- Kısa ve net cümleler. Her bölüm "ne oldu, neden, ne yapıldı" sorularını yanıtlar.
- Tarihler mutlak yazılır: "18 Aralık 2026", "dün" değil.
- PR'lara numarasıyla atıf yapılır: "PR #4".
- Kişisel bilgi yazılmaz. Repo public.

## Sorun kaydı şablonu {#sorun-kaydi-sablonu}

```md
## C7 · Kısa başlık {#c7}

**Tarih:** 18 Aralık 2026 · **Önem:** Yüksek / Orta / Düşük · **Durum:** Açık / Çözüldü (PR #n)

**Belirti:** Ne görüldü?

**Kök neden:** Neden oldu?

**Çözüm:** Ne yapıldı?

> [!IMPORTANT]
> **Ders:** Bir dahaki sefere neye dikkat edilecek?
```

Numaralar: repo geneli `R1, R2…`, Crate Shift `C1, C2…`. Yeni oyunlar kendi harfini alır. Kayıt eklenince sayfanın üstündeki tablo ve sayılar da güncellenir.

## Karar kaydı şablonu {#karar-kaydi-sablonu}

```md
# 0006 · Kısa başlık

**Durum:** <Badge type="tip">Kabul</Badge> · **Tarih:** 18 Aralık 2026

## Bağlam
Hangi sorun vardı?

## Seçenekler
| Seçenek | Artı | Eksi |
| --- | --- | --- |

## Karar
Ne seçildi?

## Sonuçlar
Bu kararın getirdiği kurallar ve bedeller.
```

## Değişiklik kaydı biçimi

`changelog.md` sayfaları zaman çizelgesi olarak görünür (`pageClass: timeline`). Her giriş bir `###` başlığı ve madde listesidir:

```md
### 18 Aralık · PR #4 · Kısa başlık

- Değişiklik 1
- Değişiklik 2
```

## Görsel öğeler

| Öğe | Yazım | GitHub'da |
| --- | --- | --- |
| Uyarı kutusu | `> [!TIP]`, `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]` | Görünür |
| Diyagram | `` ```mermaid `` kod bloğu | Görünür |
| Tablo | Markdown tablosu | Görünür |
| Durum rozeti | `<Badge type="tip">Çözüldü</Badge>` (`tip`, `warning`, `danger`, `info`) | Sadece metin |
| İstatistik kartları | `<StatGrid :items="[...]" />` | Görünmez |
| Bağlantı kartları | `<LinkCards :items="[...]" />` | Görünmez |
| Renk örneği | `<span class="swatch" style="--c:#378ADD"></span>` | Görünmez |

> [!NOTE]
> `StatGrid` ve `LinkCards` sadece sitede görünür. Önemli bilgiyi bunlara değil, metne ve tablolara yazın.

Bileşenlerde kullanılabilen ikonlar `.vitepress/theme/icons.ts` dosyasında listelenir. Menü ikonları `.vitepress/config.mts` içinde [Tabler](https://tabler.io/icons) adlarıyla verilir.

## Yeni oyun eklerken

1. `games/<oyun>/docs/` altına yukarıdaki tablodaki dosyaları açın.
2. `.vitepress/config.mts` dosyasına oyunun menüsünü ve üst menü bağlantısını ekleyin.
3. Ana sayfadaki oyun tablosuna ve `portal/index.html` dosyasına oyunu ekleyin.
