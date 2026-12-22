# Tasarım

## Renkler

Oyuncu dört tema arasından seçer. Varsayılan **Gece**. Seçim, bölüm listesinin sağ üstündeki palet butonuyla yapılır ve cihazda saklanır. Kaynak: `src/theme.ts`. Bu tablo oradaki değerlerin bir kısmını gösterir.

| Rol | Gece | Depo | Gündüz | Orman |
| --- | --- | --- | --- | --- |
| Arka plan | <span class="swatch" style="--c:#15181d"></span> `#15181d` | <span class="swatch" style="--c:#231a15"></span> `#231a15` | <span class="swatch" style="--c:#f4efe6"></span> `#f4efe6` | <span class="swatch" style="--c:#142420"></span> `#142420` |
| Panel | <span class="swatch" style="--c:#222730"></span> `#222730` | <span class="swatch" style="--c:#35281f"></span> `#35281f` | <span class="swatch" style="--c:#fffaf2"></span> `#fffaf2` | <span class="swatch" style="--c:#1e3530"></span> `#1e3530` |
| Vurgu | <span class="swatch" style="--c:#ff9f43"></span> `#ff9f43` | <span class="swatch" style="--c:#e8a33d"></span> `#e8a33d` | <span class="swatch" style="--c:#237558"></span> `#237558` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` |
| Zemin | <span class="swatch" style="--c:#252b34"></span> `#252b34` | <span class="swatch" style="--c:#3a2c23"></span> `#3a2c23` | <span class="swatch" style="--c:#e8dfd0"></span> `#e8dfd0` | <span class="swatch" style="--c:#234038"></span> `#234038` |
| Duvar | <span class="swatch" style="--c:#4d5868"></span> `#4d5868` | <span class="swatch" style="--c:#b8684c"></span> `#b8684c` | <span class="swatch" style="--c:#8f8578"></span> `#8f8578` | <span class="swatch" style="--c:#8c9a8f"></span> `#8c9a8f` |
| Hedef | <span class="swatch" style="--c:#3fd0e0"></span> `#3fd0e0` | <span class="swatch" style="--c:#5cc8b8"></span> `#5cc8b8` | <span class="swatch" style="--c:#237558"></span> `#237558` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` |
| Kasa | <span class="swatch" style="--c:#ff9f43"></span> `#ff9f43` | <span class="swatch" style="--c:#d9963f"></span> `#d9963f` | <span class="swatch" style="--c:#ef7d5f"></span> `#ef7d5f` | <span class="swatch" style="--c:#c98b5a"></span> `#c98b5a` |
| Hedefteki kasa | <span class="swatch" style="--c:#a6f0f7"></span> `#a6f0f7` | <span class="swatch" style="--c:#8fe0d2"></span> `#8fe0d2` | <span class="swatch" style="--c:#237558"></span> `#237558` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` |
| Oyuncu | <span class="swatch" style="--c:#f5f7fa"></span> `#f5f7fa` | <span class="swatch" style="--c:#f0cfa8"></span> `#f0cfa8` | <span class="swatch" style="--c:#2d4b73"></span> `#2d4b73` | <span class="swatch" style="--c:#f2e8d5"></span> `#f2e8d5` |

Her tema `theme.test.ts` içindeki kontrast kontrollerinden geçmek zorunda: metinler en az 4.5:1 (WCAG AA), duvar, hedef, kasa ve oyuncu zeminden ayrışmalı. Kasa ile hedefteki kasa arasında ton farkının yanında açıklık farkı da olmalı (en az 1.5:1), çünkü renk körlüğü olan oyuncular ikisini tonla değil açıklıkla ayırır.

## Karakterler ve karolar

Oyuncu iki stil arasından seçer: **Vektör** (varsayılan) ve **Yarı piksel**. Stil renk temasından bağımsız, yani dört rengin her biri iki stille kullanılabilir. Bütün şekiller `src/sprites.ts` içinde, 20×20 birimlik bir ızgarada tanımlanır ve kare boyutuna ölçeklenir.

| | Vektör | Yarı piksel |
| --- | --- | --- |
| Zemin ve duvar | Yuvarlak köşeli karo, ince harç çizgileri | Keskin köşeli karo, bir piksel kalınlığında harç |
| Hedef | Halka | Kare çerçeve |
| Kasa | Yuvarlak köşe, iç çerçeve ve çapraz "X" | Keskin köşe, kalın kenar ve çapraz "X" |
| Oyuncu | Yumuşak piksel adam | Piksel adam |

### Oyuncu: piksel adam (Yarı piksel)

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

### Oyuncu: yumuşak piksel adam (Vektör)

Piksel adamın aynı silüeti, yuvarlatılmış parçalarla: geniş kafa ve iki göz, gömlek, yanlarda kollar, ayakkabılı iki bacak. Stil değiştiren oyuncu aynı karakteri tanır. 20 piksellik karede de kafa, kollar ve bacaklar seçiliyor.

### Pozlar

Oyuncunun üç yönü (aşağı, yukarı, yan; sol, yanın aynası) ve beş pozu var: duruş, sol adım, sağ adım, göz kırpma, sevinç. Yukarı bakarken yüzü görünmez. Pozlar iki stilde de aynı fikirle çizilir.

### Kasa: çapraz takviyeli

Çerçeve ve köşeden köşeye "X". 20 piksel gibi küçük bir boyutta bile kasa olarak okunuyor. Hedefe oturunca rengi değişiyor. Bu iki renk arasında hem ton hem açıklık farkı var.

### Duvar: tuğla

Zemin üzerinde iki yatay ve dört dikey harç çizgisi. Desen, renk farkı az olsa bile duvarı zeminden ayırıyor.

## Hareket ve efektler

| Olay | Görüntü | Ses |
| --- | --- | --- |
| Yürüme | Küçük zıplama, adım pozu | Hafif tıkırtı, iki çeşit |
| İtme | Öne eğilme, kasanın iki yanından toz | Sürtünme ve tok vuruş |
| Hedefe oturma | Kasa büyüyüp yerine oturur, halka ve kıvılcım | Melodinin sıradaki notası |
| Dokunarak yürüme | Hedef kare kısaca parlar, oyuncu kareler arasında eşit hızla yürür | Ayak sesleri, uzun yolda seyrek |
| Ulaşılamayan yer | Oyuncu başını sallar, dokunulan kasa titrer | İnen iki kısa nota |
| İpucu | Kasanın çevresinde nabız gibi atan halka, itme yönünde ok | Yükselen iki kısa nota |
| Çarpma | İleri atılıp geri gelme, kasa titrer | Boğuk vuruş |
| Bölüm sonu | Işık dalgası, zıplayan kasalar, kollarını kaldıran oyuncu, konfeti | Yükselen ezgi ve akor |
| Yıldız | Dönerek yerine oturur, etrafına ışık halkası yayılır | Her yıldızda daha tiz bir nota |
| Yeni rekor | Yazı büyüyerek belirir, ikinci konfeti | Hızlı, parlak bir ezgi |
| Baştan | Kasalar ve oyuncu büyüyerek belirir | İnen notalar |

Efektler temanın kendi renklerini kullanır: kıvılcım ve halka hedef renginde, toz duvar renginde. Yarı piksel stilinde ikisi de karedir.

### Ses setleri

Üçü de aynı melodileri çalar, sadece çalgı değişir. Oyuncu "Görünüm ve ses" panelinden seçer.

| Set | Karakter |
| --- | --- |
| **Retro** (varsayılan) | 8-bit konsol, kare dalga |
| Ahşap | Marimba, tahta tıkırtısı |
| Kristal | Cam çan, yumuşak hava sesi |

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
| Renk teması | Mor (eski), Depo, Gece, Gündüz, Orman | **Dördü de, oyuncu seçer.** Varsayılan Gece. Mor kontrast kontrollerinden kaldı ([C12](/crate-shift/issues#c12)) | 19 Aralık 2026 |
| Stil uyumu | A: hepsi piksel, B: yarı piksel, C: hepsi vektör | **B ve C, oyuncu seçer.** Varsayılan C (Vektör). Şimdiki karışık görünüm kalktı | 19 Aralık 2026 |
| Ses seti | Ahşap, Kristal, Retro | **Üçü de, oyuncu seçer.** Varsayılan Retro | 22 Aralık 2026 |
| Vektör oyuncu | Yumuşak piksel, kapsül, depocu, çizgili | **Yumuşak piksel.** İlk vektör figürün kolları ve bacakları yoktu, piksel adama benzemiyordu | 19 Aralık 2026 |

> [!NOTE]
> İlk sürümde piksel adam vektör karoların yanında duruyordu ve iki stil birbirine uymuyordu. Artık her stil kendi içinde tutarlı (PR #9).
