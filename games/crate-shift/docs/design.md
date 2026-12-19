# Tasarım

> [!WARNING]
> Bu sayfadaki mor renk teması **yenilenecek**: Oynandıktan sonra beğenilmedi. Yeni tema seçilince bu sayfa güncellenecek. Ayrıntı: [Yol haritası](/crate-shift/roadmap#renk-temasi).

## Renkler

Kaynak: `src/theme.ts`. Bu tablo oradaki değerleri gösterir.

| Rol | Renk | Kod | Nerede |
| --- | --- | --- | --- |
| Arka plan | <span class="swatch" style="--c:#26215C"></span> | `#26215C` | Sayfa, kart önizleme zemini |
| Panel | <span class="swatch" style="--c:#3C3489"></span> | `#3C3489` | Kartlar, butonlar |
| Zemin | <span class="swatch" style="--c:#3C3489"></span> | `#3C3489` | Oyun alanı |
| Duvar | <span class="swatch" style="--c:#7F77DD"></span> | `#7F77DD` | Tuğla |
| Harç | <span class="swatch" style="--c:#534AB7"></span> | `#534AB7` | Tuğla çizgileri |
| Hedef | <span class="swatch" style="--c:#5DCAA5"></span> | `#5DCAA5` | Hedef halkası |
| Kasa | <span class="swatch" style="--c:#ED93B1"></span> | `#ED93B1` / `#993556` | Dolgu / kenar |
| Hedefteki kasa | <span class="swatch" style="--c:#5DCAA5"></span> | `#5DCAA5` / `#085041` | Dolgu / kenar |
| Oyuncu | <span class="swatch" style="--c:#9FE1CB"></span> | `#9FE1CB` · `#5DCAA5` · `#04342C` | Ten · gömlek · göz |
| Vurgu | <span class="swatch" style="--c:#5DCAA5"></span> | `#5DCAA5` | Sıradaki bölüm, birincil buton |
| Kilitli | <span class="swatch" style="--c:#312A73"></span> | `#312A73` | Kilitli kartlar |

## Karakterler ve karolar

Bütün şekiller 20×20 birimlik bir ızgarada tasarlanıyor ve kare boyutuna ölçekleniyor.

### Oyuncu: piksel adam

8×9 piksellik bir figür. `X` ten, `o` göz, `B` gömlek:

```text
..XXXX..
.XXXXXX.
.XoXXoX.
..XXXX..
XXBBBBXX
X.BBBB.X
..BBBB..
..B..B..
.BB..BB.
```

Keskin görünmesi için kare boyutu 10'un katına yuvarlanıyor. Böylece her figür pikseli tam sayıda ekran pikseline denk geliyor. Doku "en yakın komşu" filtresiyle çiziliyor.

### Kasa: çapraz takviyeli

Yuvarlatılmış kare, iç çerçeve ve köşeden köşeye "X". 24 piksel gibi küçük bir boyutta bile kasa olarak okunuyor. Hedefe oturunca yeşile dönüyor.

### Duvar: tuğla

Açık mor zemin üzerinde iki yatay ve dört dikey harç çizgisi. Desen, renk farkı az olsa bile duvarı zeminden ayırıyor.

## Ekranlar

| Ekran | Telefon | Masaüstü |
| --- | --- | --- |
| Bölüm seçimi | 2 sütun haritalı kart, dikey kaydırma | 5 sütun, kaydırmasız |
| Oyun | Tahta ortada, butonlar altta | Tahta en fazla 72 piksel kareyle ortada, butonlar en fazla 480 piksel |
| Bölüm sonu | Ortada panel | Aynı |

## Seçim geçmişi

Her tasarım kararı taslaklarla verildi. İlk genel stil tam ekran taslaklarla, sonraki değişiklikler sadece değişen öğenin seçenekleriyle gösterildi.

| Konu | Seçenekler | Seçilen | Tarih |
| --- | --- | --- | --- |
| Genel stil | A: sıcak ahşap, B: sade geometrik (mor) | **B** | 18 Aralık 2026 |
| Kasa | Çapraz takviyeli, tahtalı sandık | **Çapraz** | 18 Aralık 2026 |
| Oyuncu | Kasklı işçi, robot, damla yaratık, üstten görünüm, piksel adam, küp karakter | **Piksel adam** | 18 Aralık 2026 |
| Duvar ve zemin | Açık duvar, koyu zemin, ikisi birden, kabartma, tuğla, çerçeveli zemin | **Tuğla** | 18 Aralık 2026 |
| Bölüm seçimi | A: kart ızgarası, B: liste ve önizleme, C: haritalı kartlar | **C** | 18 Aralık 2026 |
| Skor etiketi | "23 · 4", "23 hamle · 4 itme", sadece "23 hamle" | **"23 hamle · 4 itme"** | 18 Aralık 2026 |

> [!NOTE]
> Piksel adam ile vektör kasa ve duvar arasında bir stil farkı var. Yeni renk temasında bu da ele alınacak.
