# Tasarım

## Renkler

Oyunun altı teması var. Varsayılan **Yolculuk**: her ada kendi yerinde oynanır ([Ada haritası](#harita)). Oyuncu isterse hepsi için tek bir tema seçer. Seçim, açılışın, haritanın ya da oyun ekranının sağ üstündeki palet butonuyla yapılır ve cihazda saklanır. Kaynak: `src/theme.ts`. Bu tablo oradaki değerlerin bir kısmını gösterir.

| Rol | Gece | Depo | Gündüz | Orman | Buz | Maden |
| --- | --- | --- | --- | --- | --- | --- |
| Arka plan | <span class="swatch" style="--c:#15181d"></span> `#15181d` | <span class="swatch" style="--c:#241f1e"></span> `#241f1e` | <span class="swatch" style="--c:#f4efe6"></span> `#f4efe6` | <span class="swatch" style="--c:#142420"></span> `#142420` | <span class="swatch" style="--c:#e6f0f6"></span> `#e6f0f6` | <span class="swatch" style="--c:#1a1411"></span> `#1a1411` |
| Panel | <span class="swatch" style="--c:#222730"></span> `#222730` | <span class="swatch" style="--c:#372f2d"></span> `#372f2d` | <span class="swatch" style="--c:#fffaf2"></span> `#fffaf2` | <span class="swatch" style="--c:#1e3530"></span> `#1e3530` | <span class="swatch" style="--c:#f8fcfe"></span> `#f8fcfe` | <span class="swatch" style="--c:#2b231e"></span> `#2b231e` |
| Vurgu | <span class="swatch" style="--c:#ff9f43"></span> `#ff9f43` | <span class="swatch" style="--c:#f0b64a"></span> `#f0b64a` | <span class="swatch" style="--c:#237558"></span> `#237558` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` | <span class="swatch" style="--c:#1c6a96"></span> `#1c6a96` | <span class="swatch" style="--c:#f2b13f"></span> `#f2b13f` |
| Zemin | <span class="swatch" style="--c:#252b34"></span> `#252b34` | <span class="swatch" style="--c:#6d6a66"></span> `#6d6a66` | <span class="swatch" style="--c:#e8dfd0"></span> `#e8dfd0` | <span class="swatch" style="--c:#234038"></span> `#234038` | <span class="swatch" style="--c:#cddde8"></span> `#cddde8` | <span class="swatch" style="--c:#332c28"></span> `#332c28` |
| Buz | <span class="swatch" style="--c:#357199"></span> `#357199` | <span class="swatch" style="--c:#4f86ad"></span> `#4f86ad` | <span class="swatch" style="--c:#9fcbe6"></span> `#9fcbe6` | <span class="swatch" style="--c:#17526c"></span> `#17526c` | <span class="swatch" style="--c:#7fbbe0"></span> `#7fbbe0` | <span class="swatch" style="--c:#3a769c"></span> `#3a769c` |
| Duvar | <span class="swatch" style="--c:#4d5868"></span> `#4d5868` | <span class="swatch" style="--c:#6c3129"></span> `#6c3129` | <span class="swatch" style="--c:#8f8578"></span> `#8f8578` | <span class="swatch" style="--c:#87927f"></span> `#87927f` | <span class="swatch" style="--c:#7690a5"></span> `#7690a5` | <span class="swatch" style="--c:#5c5c66"></span> `#5c5c66` |
| Hedef | <span class="swatch" style="--c:#3fd0e0"></span> `#3fd0e0` | <span class="swatch" style="--c:#4fe0cf"></span> `#4fe0cf` | <span class="swatch" style="--c:#00804a"></span> `#00804a` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` | <span class="swatch" style="--c:#6a2fb5"></span> `#6a2fb5` | <span class="swatch" style="--c:#4fe39a"></span> `#4fe39a` |
| Kasa | <span class="swatch" style="--c:#ff9f43"></span> `#ff9f43` | <span class="swatch" style="--c:#f0b64a"></span> `#f0b64a` | <span class="swatch" style="--c:#ef7d5f"></span> `#ef7d5f` | <span class="swatch" style="--c:#e96a6c"></span> `#e96a6c` | <span class="swatch" style="--c:#d86f35"></span> `#d86f35` | <span class="swatch" style="--c:#ee9450"></span> `#ee9450` |
| Hedefteki kasa | <span class="swatch" style="--c:#a6f0f7"></span> `#a6f0f7` | <span class="swatch" style="--c:#b9f6ed"></span> `#b9f6ed` | <span class="swatch" style="--c:#6dff9c"></span> `#6dff9c` | <span class="swatch" style="--c:#e6c35c"></span> `#e6c35c` | <span class="swatch" style="--c:#d3b0ff"></span> `#d3b0ff` | <span class="swatch" style="--c:#b4ffd6"></span> `#b4ffd6` |
| Oyuncu | <span class="swatch" style="--c:#f5f7fa"></span> `#f5f7fa` | <span class="swatch" style="--c:#f7e4cc"></span> `#f7e4cc` | <span class="swatch" style="--c:#2d4b73"></span> `#2d4b73` | <span class="swatch" style="--c:#f2e8d5"></span> `#f2e8d5` | <span class="swatch" style="--c:#26405c"></span> `#26405c` | <span class="swatch" style="--c:#f7efe6"></span> `#f7efe6` |

Her tema `theme.test.ts` içindeki kontrast kontrollerinden geçmek zorunda: metinler en az 4.5:1 (WCAG AA), duvar, hedef, kasa ve oyuncu zeminden, son üçü buzdan da ayrışmalı. Kasa, duvardan da renkçe uzak olmalı (ΔE en az 35), yoksa göz onu duvarın içinde arar. Kasa ile hedefteki kasa arasında ton farkının yanında açıklık farkı da olmalı (en az 1.5:1), çünkü renk körlüğü olan oyuncular ikisini tonla değil açıklıkla ayırır.

## 3D dünya

Tahta küçük bir maket gibi: bir toprak bloğunun üstünde duvarlar, kasalar ve usta. Kamera 58 derecelik açıyla önden bakar. Bu açıda duvarların arkası görünür kalır. Işık soldan ve biraz önden gelir, böylece oyuncuya bakan yüzler aydınlıktır.

Oyuncu iki stil arasından seçer. Stil renk temasından bağımsızdır.

| | Low-poly (varsayılan) | Voxel |
| --- | --- | --- |
| Zemin ve duvar | Köşeli kayalar, her yüzeyi biraz farklı tonda | 0,2 birimlik küpler, kenarları kırık toprak |
| Kasa | Kirişli, çapraz destekli sandık | Küplerden örülmüş, girintili panelli sandık |
| Buz | Farklı tonda yüzeyler, ince çatlaklar, girintili kırağı | 0,1 birimlik küpler, noktalardan çatlaklar, küp küp kırağı |
| Hedef | Dört köşe ve ortada baklava | Dört köşe ve ortada artı, küplerden |
| Usta | Az yüzeyli figür | Aynı yuvarlak figür, 0,034 birimlik ince küplerden |

Duvarların üstündeki süsler temaya göre değişir: Gece'de fener, küçük çam ve baykuş, Depo'da varil ve çuval, Gündüz'de çalı, ot ve birkaç çiçek, Orman'da mantar, eğrelti otu ve kütük. Süsler sadece arkasında oynanan kare olmayan duvarlara konur, hiçbir şeyi örtmez.

Buz, bütün kareleri üstünde tek bir yüzeydir. Derin yerleri koyu, bulutlu yerleri ve üstüne düşen ışık açıktır, kenarında kırağı vardır. Kareler arasında yalnızca ince bir çizgi durur: oyuncu, kasanın nereye kadar kayacağını sayabilmeli.

Hedefin çevresinde buz sade kalır ve hedef orada ışımaz, yoksa işaret çatlakların ve parıltının içinde kaybolur. Buzun yalnızca ana rengi değil, en koyu ve en açık tonu da kasadan en az 1.5:1 ayrışmak zorundadır. Bu yüzden koyu zeminli temalarda buz az, Gündüz'de çok beyazlaşır.

Duvarlar bilerek alçaktır (0,36 birim). İlk taslaklarda yüksek duvarlar arkalarındaki hedefleri örtüyordu.

### Tuğla depo

Depo, rengi değişmiş bir kaya dünyası değil, gerçek bir yerdir. Temanın duvar türü `brick` olduğunda tuğla duvarlar ve üstlerindeki eşyalar birlikte gelir.

| Parça | Görünüş |
| --- | --- |
| Duvar | Yontulmuş tuğlalar. Voxel'de farklı uzunlukta ve tonda, ince derzli küpler |
| Zemin | Beton, duvar boyunca kesintisiz sarı çizgi. Hedefe değmez |
| Eşyalar | Çelik variller, palet üstünde ağzı bağlı çuvallar |
| Kasa | Tahtaları aralıklı, tek çaprazlı sandık |
| Buz | Komşu tuğlalar kırağı tutar |

Tuğlaların tonu rastgele seçilir ama yan yana gelen iki tuğla aynı olmaz. İlk taslakta açık ve koyu tuğlalar sırayla diziliyordu ve duvar kopyalanmış bir desen gibi duruyordu.

### Çevre {#cevre}

Bir yeri olan temada tahta, o yerin 19 kasa boyu üstünde asılı durur. Çevre 3D sahnenin parçası değil, pastel bir resimdir. Canlı 3D çevre taslakta daha göz alıcıydı, ama gözü bulmacadan çekiyordu.

| Kural | Neden |
| --- | --- |
| Resim, tahtanın önündeki kamerayla çekilir | Manzara karşıdan, tahta yukarıdan görününce ikisi birbirine ait durmuyor |
| Soluk, bulanık ve %65 koyu | Keskin ve parlak olan tek şey tahta |
| Tahta dönerken manzara durur, yalnızca tahtanın gölgesi döner | Bütün ekran dönünce göz bulmacadan kopuyordu. Gölge de dursaydı şekli tahtaya uymazdı |
| Yer başına tek, küçük bir hareket | Göz hareketi istemeden izler. Depo'da lambaların altında toz uçuşur, Gece'de göletteki yıldızlar göz kırpar, Gündüz'de tohumlar uçuşur, Orman'da ateş böcekleri yanıp söner, Buz'da tek tük kar yağar, Maden'de altın tozu parlar |
| Tahtanın gölgesi resmin parçasıdır | Yüksekliği en iyi o anlatır. Gerçekte ekrandan çıkardı, görünür alanda tutulur |
| Çevrede kasaya benzeyen eşya yoktur | Oyuncu onu oyunun kasası sanabilir |

Depo'da çevre geniş ve duvarsızdır: her yöne uzanan raf sıraları, aralarında geçitler, tahtanın yakınında paletler, variller, el arabası ve park etmiş bir forklift.

Gece'de çevre bir orman açıklığıdır: iki çadır, kamp ateşi, devrilmiş kütükler ve her yanda çamlar. Yukarıdan bakınca gök görünmez, ay ve yıldızlar gölette yansır. Duvarlardaki fenerler çevresindeki taşı ve zemini ılık bir ışıkla boyar. Bu ışıkta da hedef zeminden en az 3:1 ayrışır.

Gündüz'de çevre bir çayırdır: tahtanın arkasından ve solundan kıvrılan bir nehir, üstünde ahşap bir köprü, meşeler, çalılar ve birkaç papatya. Duvarların üstünü yer yer çimen bürür. Bütün yeşiller sarıya çalar, çünkü hedef de yeşildir ve ona benzeyen bir şey olmamalı.

Açık temanın yazıları koyudur, resim ise her temada koyu. Panel olmadan kontrast 1.5–1.8'e düşüyordu, gereken 4.5. Bu yüzden oyun ekranının bütün yazıları ve butonları [iki panelin](#oyun-ekrani) üstünde durur.

Orman'da çevre eski bir çam ormanıdır: devrilmiş kütükler, yosunlu kayalar, eğrelti otları ve kırmızı mantarlar. Ağaçların arasından yer yer güneş sızar. Duvarların çoğunu yosun kaplar. Kasa, yeşilin karşıtı olan kırmızıdır, bu yüzden duvarlardaki mantarlar kahverengidir.

Buz'da çevre karlı bir düzlüktür: donmuş bir nehir, iki iglo, karlı çamlar ve yerden yükselen buz sivrileri. Resimdeki kar gerçekte olduğundan çok daha mavidir, çünkü %65 karartılınca beyaz kar düz griye dönüyordu. Açılışta yakından bakıldığı için orada kar beyazdır. Duvarların yalnızca bir kısmı karla kaplıdır, yoksa beyaz zeminden ayrılmazlardı. Hedef mordur: mavi ve beyazın arasında başka hiçbir şeye benzemez.

Maden'de çevre yerin altıdır: tahtanın arkasından geçen raylar, altın dolu arabalar, tavanı tutan ahşap direkler, fenerler ve sivri kayalar. Duvarlar gri taştır. İlk denemede kahverengiydiler ve fener ışığında kasayla aynı turuncuya dönüyorlardı ([C26](issues.md#c26)). Araba duvarların üstüne konmaz, yukarıdan bakınca kasaya benziyor.

### Usta

Ak sakallı, baretinde lambası olan yaşlı bir madenci. Kısa boylu ve tıknaz: kafası bareti ile birlikte boyunun yarısı. Kollarını sıvamış, deri askı ve büyük eldiven takıyor. Teni, sakalı, derisi ve lambası her temada aynıdır; gömleği, pantolonu ve bareti temaya uyar. Baret ya da pantolon zeminle en az 4.5:1 kontrastlıdır, bu testle denetlenir.

Ölçüleri bilerek kabadır. Telefonda bir kare yaklaşık 45 piksel; kemerdeki çekiç ya da toka gibi ayrıntılar orada birbirine karışır. Uzaktan üç şey okunmalı: baret, lamba ve sakal.

Yüzü yukarıdan da görünsün diye kameradan hafifçe geriye yaslanır ve bareti biraz arkadadır. Kasa iterken doğrulur, yoksa elleri kasaya yetişmez.

| Durum | Hareket |
| --- | --- |
| Yürüme | Kollar ve bacaklar ters yönde sallanır, her karede öbür ayak |
| İtme | Öne eğilir, elleri kasada, bacaklarıyla güç alır |
| Çarpma | Geri sendeler, kaskı zıplar |
| Ulaşılamayan yer | Başını sallar, ellerini açar |
| Bekleme | Nefes alır, göz kırpar, etrafına bakar, kaskını düzeltir |
| Bölüm sonu | Kaskını havaya atar, zıplar, kaskı başıyla yakalar |

### Hedef: park yeri

Dört köşesi ve ortası işaretli bir kare. Köşeler, usta ya da başka bir şey üstündeyken de seçilir. İşaret kasadan küçüktür, bu yüzden kasa oturunca hiçbir parçası altından taşmaz. Her temada aynı şekildedir, çünkü oyuncunun bir bakışta tanıması gerekir.

### Kasa: çapraz takviyeli

Çerçeve ve köşeden köşeye "X" (Depo'da tahtalar ve tek çapraz). Küçük ekranda bile kasa olarak okunuyor. Hedefe oturunca rengi değişiyor. Bu iki renk arasında hem ton hem açıklık farkı var.

### Açılış {#acilis}

Usta yakından görünür, yanında üst üste kasalar, arkasında temanın mekânı vardır. Bölümlerde her şey yukarıdan ve küçük göründüğü için mekânın ufku ve ustanın yüzü yalnızca burada seçilir.

| Kural | Neden |
| --- | --- |
| Kamera ustanın göz hizasındadır | İlk bakışta bir harita değil, bir karakter ve bir yer görünsün |
| Usta ile kamera arasına hiçbir şey konmaz | Mekânların eşyaları tahtaya göre dizilidir, öne düşenler burada çıkarılır |
| Usta başlığın altı ile butonların üstü arasına sığar | Telefon dik de yan da tutulsa yüzü görünür |
| Açılışta ve arada bir el sallar, "Devam" deyince sevinir | Ekran durgun bir resim gibi kalmasın |

Logonun harfleri kasa damgası gibi parçalıdır ve ikinci satır yana itilmiştir. Renkleri temanın kasa renkleridir. Çevresindeki koyu kenar, açık gökyüzünde de okunmasını sağlar.

### Oyun ekranı {#oyun-ekrani}

Yerleşim her temada aynıdır, yalnızca renkler değişir.

| Yer | İçindekiler |
| --- | --- |
| Üst panel | Geri butonu, bölümün numarası ve adı, ses ve tema butonu. Altında üç kutu: hamle, itme, kupayla en iyi skor |
| Alt panel | Nasıl oynandığı ya da ipucu, altında Geri al, İpucu ve Baştan |

En iyi skor yanındaki kutularla aynı sıradadır: önce hamle, sonra itme. Bölüm daha önce çözülmediyse kutusu görünmez.

## Hareket ve efektler

| Olay | Görüntü | Ses |
| --- | --- | --- |
| Yürüme | Usta adım atar | Hafif tıkırtı, iki çeşit |
| İtme | Kasaya yaslanır, kasanın iki yanından toz | Sürtünme ve tok vuruş |
| Buzda kayma | Usta durur, kasa tek başına kayar | Uzaklaşan hışırtı, engele çarparsa tok vuruş |
| Hedefe oturma | Kasa büyüyüp yerine oturur, halka ve kıvılcım | Melodinin sıradaki notası |
| Dokunarak yürüme | Hedef kare kısaca parlar, oyuncu kareler arasında eşit hızla yürür | Ayak sesleri, uzun yolda seyrek |
| Ulaşılamayan yer | Oyuncu başını sallar, dokunulan kasa titrer | İnen iki kısa nota |
| İpucu | Kasanın çevresinde nabız gibi atan halka, itme yönünde ok | Yükselen iki kısa nota |
| Açılış | Usta el sallar, "Devam" deyince kaskını atıp sevinir | |
| Çarpma | Sendeler, kaskı zıplar, kasa titrer | Boğuk vuruş |
| Bölüm açılışı | Yer kare kare kurulur, usta ve kasalar düşüp hafifçe sekerek oturur | |
| Bölüm sonu | Zemini kaldıran ışık dalgası, zıplayan kasalar, kaskını atan usta, konfeti | Yükselen ezgi ve akor |
| Yıldız | Dönerek yerine oturur, etrafına ışık halkası yayılır | Her yıldızda daha tiz bir nota |
| Yeni rekor | Yazı büyüyerek belirir, ikinci konfeti | Hızlı, parlak bir ezgi |
| Baştan | Kasalar ve usta büyüyerek belirir | İnen notalar |

Efektler temanın kendi renklerini kullanır: kıvılcım ve halka hedef renginde, toz duvar renginde. Voxel stilinde parçalar küp, low-poly'de küçük dört yüzlüdür.

### Ada haritası {#harita}

Bölümler altı adaya dağılır. Ana yol Çayır'dan Maden'e gider, Buzhane Depo'dan ayrılan bir yan yoldur.

| Ada | Tema | Kalkan | Bölümler |
| --- | --- | --- | --- |
| Çayır | Gündüz | 1, Başlangıç | 1–15 |
| Depo | Depo | 2, Kolay | 16–30 |
| Orman | Orman | 3, Zor | 31–55 |
| Kamp | Gece | 4, Çok zor | 56–80 |
| Maden | Maden | 5, En zor | 81–100 |
| Buzhane | Buz | Kar tanesi, yeni kural | 101–120 |

- Bütün köprüler düz, aynı uzunlukta ve aynı sayıda tahtadan. Buzhane'ninki buzdan.
- Ustanın bir adada yürüdüğü yollar boştur. Hiçbir şeyin içinden geçmez, bir test bunu iki stilde ölçer.
- Ad etiketleri adaların altında durur, adaları ve köprüleri kapatmaz.
- Kalkan mat ile parlak arasında bir gümüştür ve bütün temalarda aynıdır.
- Telefonu yan çevirince panel haritanın yanına geçer. Sığmayan harita parmakla kaydırılır.

### Arka planlar

| Tema | Arka plan |
| --- | --- |
| Gece | Parıldayan yıldızlar, dokuz saniyede bir kayan yıldız. Açılışta ve haritada |
| Depo | Hangarın çatı kirişleri, kemerli pencereler ve düşen ışık, uçuşan toz. Açılışta ve haritada, bölümde [çevre](#cevre) örter |
| Gündüz | Sıcak güneş ışığı, süzülen bulut gölgeleri. Açılışta ve haritada |
| Orman | Ağaç silüetleri, yanıp sönen ateş böcekleri. Açılışta ve haritada |
| Buz | Uzakta yumuşak tepeler, yavaşça yağan kar. Açılışta ve haritada |
| Maden | Tavandan sarkan sivri kayalar, parıldayan altın tozu. Açılışta ve haritada |

Hepsi yavaş ve sönüktür, tahtayla yarışmaz. Üstündeki yazılar gökyüzünün hem üst hem alt rengiyle kontrast testinden geçer. "Hareketi azalt" açıksa arka plan durur, bölüm açılışı oynatılmaz.

### Müzik

Do majör, 72 vuruş, 27 saniyelik sakin bir döngü. İlk yarıda yumuşak akorlar ve kırık notalar, ikinci yarıda sade bir melodi var. Hedef notalarıyla aynı tonda olduğu için kasalar müziğin üstüne uyumlu düşer.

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
| Açılış | Başlık üstte, usta ortada, butonlar altta | Aynı, mekândan daha çok şey görünür |
| Bölüm seçimi | 2 sütun haritalı kart, dikey kaydırma | 5 sütun, kaydırmasız |
| Oyun | Tahta ortada, [paneller](#oyun-ekrani) üstte ve altta | Tahta sütuna sığan en büyük boyutta, paneller en fazla 720 piksel |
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
| Derinlik | 2.5D (hafif, orta, belirgin), gerçek 3D | **Gerçek 3D** | 22 Aralık 2026 |
| 3D stil | Maket, low-poly, voxel, kil, çizgi film, 8-bit, retro konsol, neon | **Low-poly ve voxel, oyuncu seçer** | 22 Aralık 2026 |
| 3D oyuncu | Bıyıklı ya da bıyıksız kasklı usta | **Bıyıklı usta** | 22 Aralık 2026 |
| Yeni usta | Minik, Madenci, Robot, Kunduz | **Madenci.** Bıyıklı ve tulumlu ustanın yerini aldı: ayrıntıları oyun boyutunda kayboluyordu ve tanınmış bir oyun karakterini andırıyordu | 24 Aralık 2026 |
| Voxel usta | İnce, orta, iri küp | **İnce küp.** İlk Voxel madenci düz kutulardan oluşuyordu ve parçalarında farklı boyda küpler vardı. Kasaların küpleri daha iri, ama yüz ifadesi ince küp istiyor | 24 Aralık 2026 |
| Müzik | Sakin, Meraklı, Ritimli | **Sakin** | 22 Aralık 2026 |
| Vektör oyuncu | Yumuşak piksel, kapsül, depocu, çizgili | **Yumuşak piksel.** İlk vektör figürün kolları ve bacakları yoktu, piksel adama benzemiyordu | 19 Aralık 2026 |

> [!NOTE]
> PR #9 ile #14 arasında oyunun iki 2D stili vardı: Vektör ve Yarı piksel. Piksel adam o dönemin oyuncusuydu. PR #15'te hepsinin yerini 3D aldı.
