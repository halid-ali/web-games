# Sorunlar

Crate Shift'te çıkan sorunlar: belirti, kök neden, çözüm ve ders. Repo geneli sorunlar için: [Sorunlar](/issues).

<StatGrid :items="[
  { label: 'Açık', value: 1, icon: 'alert-circle', tone: 'warning' },
  { label: 'Çözüldü', value: 27, icon: 'circle-check', tone: 'tip' },
]" />

| No | Sorun | Kaynak | Önem | Durum |
| --- | --- | --- | --- | --- |
| [C28](#c28) | Bütün bölümler açıkken "Devam" bölüm atlıyor | Tarayıcı testi | Düşük | <Badge type="tip">Çözüldü</Badge> PR #41 |
| [C27](#c27) | Forklift ve raflar titriyor | Kullanıcı | Düşük | <Badge type="tip">Çözüldü</Badge> PR #41 |
| [C26](#c26) | Maden'de fenerin yanındaki duvar kasa gibi görünüyor | Tarayıcı testi | Orta | <Badge type="tip">Çözüldü</Badge> PR #40 |
| [C25](#c25) | Orman'da kasanın hedefe oturduğu zor seçiliyor | Tasarım incelemesi | Orta | <Badge type="tip">Çözüldü</Badge> PR #35 |
| [C24](#c24) | Gündüz'de kasa hedefe oturunca sönüyor | Tasarım incelemesi | Orta | <Badge type="tip">Çözüldü</Badge> PR #34 |
| [C23](#c23) | Gece'de usta hedefle aynı renkte | Tasarım incelemesi | Orta | <Badge type="tip">Çözüldü</Badge> PR #33 |
| [C22](#c22) | Depo'da kasalar duvara karışıyor | Tasarım incelemesi | Orta | <Badge type="tip">Çözüldü</Badge> PR #30 |
| [C21](#c21) | Hedef işareti karenin ortasında değil | Kullanıcı | Düşük | <Badge type="tip">Çözüldü</Badge> PR #28 |
| [C20](#c20) | Low-poly kasanın kenarları tırtıklı | Kullanıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #28 |
| [C19](#c19) | Uzun yürüyüşte adım sesi adıma uymuyor | Kullanıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #27 |
| [C18](#c18) | Almanca klavyede geri alma Y'ye düşüyor | Kullanıcı | Düşük | <Badge type="tip">Çözüldü</Badge> PR #26 |
| [C17](#c17) | Trackpad ile dönüş yarıda kesiliyor | Kullanıcı (Mac) | Orta | <Badge type="tip">Çözüldü</Badge> PR #25 |
| [C16](#c16) | CI, 100 bölümle süre sınırına takılıyor | CI | Orta | <Badge type="tip">Çözüldü</Badge> PR #20 |
| [C15](#c15) | Zor bölümler kolay çözülüyor | Kullanıcı | Yüksek | <Badge type="tip">Çözüldü</Badge> PR #18 |
| [C14](#c14) | Hedefin içinde koyu leke | Kullanıcı | Düşük | <Badge type="tip">Çözüldü</Badge> PR #17 |
| [C13](#c13) | Son kasanın efektleri görünmüyor | Tarayıcı testi | Orta | <Badge type="tip">Çözüldü</Badge> PR #10 |
| [C12](#c12) | Mor temada kilitli kart yazısı ve hedefteki kasa zor seçiliyor | Kontrast ölçümü | Orta | <Badge type="tip">Çözüldü</Badge> PR #8 |
| [C11](#c11) | Renkler üç ayrı dosyada tekrar ediyor | Kod incelemesi | Düşük | <Badge type="tip">Çözüldü</Badge> PR #7 |
| [C10](#c10) | Offline ve ana ekrana ekleme doğrulanmadı | Test | Orta | <Badge type="warning">Doğrulama bekliyor</Badge> |
| [C9](#c9) | Bölüm sonu panelinde odak yanlış butonda | Tarayıcı testi | Düşük | <Badge type="tip">Çözüldü</Badge> PR #4 |
| [C8](#c8) | Önceki skorlar görünmüyor | Kullanıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #4 |
| [C7](#c7) | Ana ekrana geri dönülemiyor | Kullanıcı | Yüksek | <Badge type="tip">Çözüldü</Badge> PR #4 |
| [C6](#c6) | Masaüstünde bölüm seçimi kaydırma istiyor | Kullanıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #4 |
| [C5](#c5) | Zemin ve duvar zor ayırt ediliyor | Kullanıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #3 |
| [C4](#c4) | Uzun kaydırma birden fazla adım attırıyor | Kullanıcı (iPhone) | Yüksek | <Badge type="tip">Çözüldü</Badge> PR #3 |
| [C3](#c3) | Test haritasında kutu ve hedef sayısı tutmuyordu | Test | Düşük | <Badge type="tip">Çözüldü</Badge> PR #1 |
| [C2](#c2) | İki bölüm baştan çözülemezdi | Çözücü | Yüksek | <Badge type="tip">Çözüldü</Badge> PR #1 |
| [C1](#c1) | Bir bölümde oyuncu yoktu | Ayrıştırıcı | Orta | <Badge type="tip">Çözüldü</Badge> PR #1 |

## C28 · Bütün bölümler açıkken "Devam" bölüm atlıyor {#c28}

**Tarih:** 25 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #41)

**Belirti:** Test için bütün bölümler açılmıştı. 6. bölümü oynadıktan sonra "Devam" 16. bölümü gösteriyordu.

**Kök neden:** `nextLevel` kilitleri kendisi hesaplıyordu ve bu ayarı bilmiyordu. Kilitli saydığı bölümü atlayıp sonraki grubun ilk açık bölümünü seçiyordu.

**Çözüm:** Hangi bölümün açık olduğunu artık çağıran söylüyor.

> [!IMPORTANT]
> **Ders:** Aynı soruya ("bu bölüm açık mı?") iki yerde cevap verilirse biri eksik kalır.

## C27 · Forklift ve raflar titriyor {#c27}

**Tarih:** 25 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #41)

**Belirti:** Ada taslağında forkliftin üstünde kıpırdayan çizgiler vardı. Aynı parçalar oyundaki depoda ve açılış ekranında da kullanılıyor.

**Kök neden:** Farklı renkte iki kutunun yüzleri tam aynı düzlemdeydi. Ekran kartı hangisinin önde olduğunu seçemiyor ve kareden kareye karar değiştiriyor.

**Çözüm:** `apart` böyle iki kutudan birini kıl payı büyütüyor. Test, haritadaki ve bütün yerlerdeki eşyalarda ortak yüz arıyor.

> [!IMPORTANT]
> **Ders:** Üst üste gelen kutular aynı ölçüyü paylaşmamalı. Göz bunu geç fark eder, test hemen.

## C26 · Maden'de fenerin yanındaki duvar kasa gibi görünüyor {#c26}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #40, yayına girmeden)

**Belirti:** Yeni Maden temasında duvarlar kahverengi kayaydı. Fenerlerin yakınındaki duvarlar kasalarla aynı turuncuya dönüyordu.

**Kök neden:** Test kasayı duvarın yalnızca kendi rengiyle karşılaştırıyordu. Fener ışığı duvarın rengine işleniyor ve onu turuncuya çekiyor.

**Çözüm:** Duvarlar gri taş oldu. Yeni test, fenerli iki temada bütün bölümlerin ışık alan duvarlarını kasayla karşılaştırıyor (ΔE en az 25).

> [!IMPORTANT]
> **Ders:** Renk kuralları temadaki değerle değil, ekranda görünen renkle denetlenmeli.

## C25 · Orman'da kasanın hedefe oturduğu zor seçiliyor {#c25}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #35)

**Belirti:** Orman'da kasa turuncumsu kahverengi, hedefe oturmuş kasa sarıydı. İkisi yan yana dururken hangisinin yerinde olduğu bir bakışta görünmüyordu.

**Kök neden:** Test iki kasa arasında yalnızca açıklık farkı istiyor (en az 1.5:1). Orman 1.68 ile geçiyordu, ama iki renk ton olarak birbirine yakındı (ΔE 31).

**Çözüm:** Hedefteki kasa oyunun sarısı olarak kaldı, normal kasa kırmızı oldu. Şimdi ΔE 62, açıklık farkı 1.83:1. Hedef rengini koruyan test artık dört temada da çalışıyor. Orman'da turuncu bareti sarı hedefe fazla yakın buldu (ΔE 31, en az 35 olmalı), baret biraz daha turuncu oldu.

> [!IMPORTANT]
> **Ders:** Açıklık farkı renk körlüğü için şart, ama tek başına yetmez. Ton farkına da ayrıca bakılmalı.

## C24 · Gündüz'de kasa hedefe oturunca sönüyor {#c24}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #34)

**Belirti:** Hedefe oturan kasa parlak mercandan koyu yeşile dönüyordu. Başarı anı bir ödül gibi değil, kasa kapanmış gibi görünüyordu. Çalılar da aynı yeşildi.

**Kök neden:** Hedef, hedefteki kasa ve arayüzün vurgu rengi tek bir yeşildi. O yeşil, açık zeminde yazı olarak okunsun diye koyu seçilmişti. Test de kasa ile hedefteki kasa arasında yalnızca açıklık farkı istiyor, hangisinin açık olduğuna bakmıyor.

**Çözüm:** Üç rol ayrıldı: hedef canlı yeşil, hedefteki kasa fosforlu açık yeşil, arayüz eskisi gibi. Bitkiler sarıya çekildi. Hedef rengini koruyan test Gündüz'ü de kapsıyor. Taslaktaki çalı yeşilini hedefe fazla yakın buldu (ΔE 32, en az 35 olmalı), renk düzeltildi.

> [!IMPORTANT]
> **Ders:** Arayüzde okunan bir renk oyunda ödül gibi görünmeyebilir. Her rol kendi rengini alır.

## C23 · Gece'de usta hedefle aynı renkte {#c23}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #33)

**Belirti:** Gece temasında ustanın gömleği hedeflerle birebir aynı turkuazdı, duvarlardaki kristaller de ona yakındı. Göz hedef ararken ustaya takılıyordu.

**Kök neden:** Testler hedefi yalnızca zemin ve buzla karşılaştırıyordu. Hedefe benzeyen başka bir şey olup olmadığına kimse bakmıyordu.

**Çözüm:** Gömlek kırmızı oldu, kristallerin yerini fenerler aldı. PR #32 ile gelen test, çevresi olan temalarda hedef ve hedefteki kasa renginin gömlek, baret, kasa ve süslerden en az 35 (ΔE) uzak olmasını istiyor.

> [!IMPORTANT]
> **Ders:** Bir oyun işaretinin rengi yalnızca okunur değil, tek de olmalı.

## C22 · Depo'da kasalar duvara karışıyor {#c22}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #30)

**Belirti:** Depo'da göze ilk çarpan şey turuncu duvarlardı, turuncu kasalar aralarında kayboluyordu.

**Kök neden:** Testler kasayı zemin, buz ve hedefteki kasa ile karşılaştırıyordu, duvarla hiç karşılaştırmıyordu. Ekranda ölçülen fark Gece'de 76, Depo'da 17 idi (ΔE).

**Çözüm:** Depo koyu tuğla duvar ve sarı kasalarla yeniden çizildi, fark 55-60'a çıktı. Yeni test her temada kasa ile duvar arasında en az 35 istiyor, eski Depo bundan geçemiyor.

> [!IMPORTANT]
> **Ders:** Kontrast testi yalnızca sorulan çiftleri korur. Yeni bir renk eklenince ekranda yan yana gelen bütün çiftler düşünülmeli.

## C21 · Hedef işareti karenin ortasında değil {#c21}

**Tarih:** 25 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #28)

**Belirti:** Hedefler, en çok Voxel'de, karelerinden biraz yukarıda ve kaymış görünüyordu.

**Kök neden:** İki ayrı kayma vardı. İşaret ve ışıması bilerek 0,02-0,04 birim geriye alınmıştı. Voxel'de karelerin arasındaki koyu çizgi de tam bir küp sırasıydı ve iki kareden yalnızca birine aitti. Karenin görünen ortası bu yüzden gerçek ortası değildi.

**Çözüm:** İşaret, ışıma ve çizgiler ortalandı. Çizgi artık iki karenin tam arasında duran ince bir şerit. İşaret daha alçak, çünkü yüksek bir şekil önden bakınca geride görünür.

> [!IMPORTANT]
> **Ders:** Bir şey kaymış görünüyorsa önce neye göre kaymış göründüğüne bakılmalı. Burada asıl kayan, hedefin çevresindeki zemindi.

## C20 · Low-poly kasanın kenarları tırtıklı {#c20}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #28)

**Belirti:** Low-poly kasaların köşelerinde tırtıklı, kamera oynadıkça titreşen lekeler vardı.

**Kök neden:** On iki kirişin hepsi kasanın tam boyundaydı ve köşelerde aynı yeri kaplıyordu. Köşeleri rastgele biraz kaydırıldığı için iki yüzeyden hangisinin önde olduğu pikselden piksele değişiyordu.

**Çözüm:** Kasa gerçek bir sandık gibi kuruldu: uzun kirişler, direkler, yan kirişler ve çaprazlar sırayla daha içeride. Her basamak, köşelerin kayabileceği mesafeden büyük. Yeni test kasaya beş yönden ışın gönderip üst üste gelen yüzey arıyor. Eski kasada 200'den fazla bulmuştu.

> [!IMPORTANT]
> **Ders:** Parçaların yüzeyleri aynı düzlemde buluşmamalı. Ekranda ara sıra görülen bir titreşim, modelde kolayca ölçülebilir.

## C19 · Uzun yürüyüşte adım sesi adıma uymuyor {#c19}

**Tarih:** 25 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #27)

**Belirti:** Usta düz inerken sesler adımlara uyuyor, farklı satır ve sütunlardan geçen bir rotada uymuyordu.

**Kök neden:** Dönemeç değil, uzunluk. 8 kare ve üzeri yürüyüşte usta hızlanıyordu. Takırtı olmasın diye ses her ikinci karede bir çalıyor, bacaklar ise en hızlı 120 ms'de bir adım atıyordu. 8 karelik yolda 4 ses ve 7 adım vardı. Bölümlerin başlangıç dizilişlerinde 8 karelik düz yol yok, bu yüzden sorun yalnızca dönemeçli yollarda duyuluyordu.

**Çözüm:** Bacakların durumu `Gait` sınıfına taşındı. Ayak yere basınca tahta bunu bildirir (`onFootstep`), ses o anda çalar. Usta dururken başlayan her yürüyüş aynı pozisyondan başlar.

> [!IMPORTANT]
> **Ders:** Birlikte duyulup görülecek iki şey aynı kaynaktan beslenmeli. Ayrı ayrı hesaplanan iki ritim, biri değişince sessizce ayrılır.

## C18 · Almanca klavyede geri alma Y'ye düşüyor {#c18}

**Tarih:** 25 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #26)

**Belirti:** Ekrandaki ipucu "Z geri al" diyor, ama Almanca klavyede Z bir şey yapmıyor, Y geri alıyordu.

**Kök neden:** Bütün tuşlar `event.code` ile okunuyordu. Bu değer tuşun üzerindeki harfi değil, US klavyedeki yerini söyler. Almanca klavyede Z ile Y yer değiştirir.

**Çözüm:** WASD yere göre (`code`), Z, U, R ve H harfe göre (`key`) okunuyor. Kiril gibi Latin harfi yazmayan klavyelerde harfler de yere göre okunur. İkisi çakışırsa hareket kazanır: Fransızca klavyede Z, W'nin yerindedir ve yukarı yürütür, geri alma orada U veya Backspace iledir.

> [!IMPORTANT]
> **Ders:** Parmakların dizilişi önemliyse `code`, ekranda adı yazan bir harfse `key` kullanılmalı.

## C17 · Trackpad ile dönüş yarıda kesiliyor {#c17}

**Tarih:** 24 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #25)

**Belirti:** Mac'te iki parmakla tahtayı döndürürken önce sağ tık menüsü açıldı. Menü engellendikten sonra da dönüş, fare tahtanın üstüne gelince hemen bitti.

**Kök neden:** Üç ayrı durum dönüşü bitiriyordu. Trackpad'in araya kattığı bir tık yeni bir hareket sayılıyor, altında tahta varsa ustayı da yürütüyordu. Parmaklar 140 ms durunca bırakılmış sayılıyordu. Basılı tutarken gelen kaydırma yok sayılıyordu.

**Çözüm:** Dönüş sürerken basmak dönüşü ne bitirir ne adım attırır. Trackpad'de bitiş artık süreye bakmıyor: tahta, pusulaya basılana ya da hamle yapılana kadar dönük kalıyor. Basılı tutma ve kaydırma birbirine eklenir.

> [!IMPORTANT]
> **Ders:** Trackpad fare gibi görünür ama fare gibi davranmaz: tık, kaydırma ve duraklama iç içe gelir. Yeni bir hareket telefon, fare ve trackpad için ayrı ayrı düşünülmeli.

## C16 · CI, 100 bölümle süre sınırına takılıyor {#c16}

**Tarih:** 24 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #20)

**Belirti:** PR #19'un CI'ı geçti, merge sonrası `main` üzerindeki aynı testler `Test timed out in 5000ms` ile kırıldı. Yayın etkilenmedi.

**Kök neden:** `models.test.ts` içindeki iki test bütün bölümlerin 3D zeminini tek testte kuruyordu. 100 bölümle bilgisayarda 2,5 saniye, CI'da 5 saniyenin biraz altı ya da üstü sürüyordu. Sonuç, makinenin o anki hızına kalmıştı.

**Çözüm:** Bölümleri dolaşan ağır testler `it.each` ile bölüm başına ayrıldı, zemin bölüm ve stil başına bir kez kuruluyor. En uzun test bilgisayarda 0,6 saniye. Süre sınırı değişmedi.

> [!IMPORTANT]
> **Ders:** Bütün bölümleri tek testte dolaşmayın, `it.each` kullanın. Yoksa her yeni bölüm testi süre sınırına yaklaştırır.

## C15 · Zor bölümler kolay çözülüyor {#c15}

**Tarih:** 24 Aralık 2026 · **Önem:** Yüksek · **Durum:** Çözüldü (PR #18), yeni bölümlerden ikisi oynandı ve yeterince zor bulundu

**Belirti:** Oyun iPhone'da oynandı, en zor bölümler bile kolayca çözüldü.

**Kök neden:** Zorluk en az itme sayısıyla ölçülüyordu, bu da mesafeyi gösteriyor. Son bölüm `cs-30` 32 itme istiyordu ama üç kasa da birbirine hiç engel olmadan hedefine gidiyordu. Üretici de aynı ölçüyle arıyor, en fazla 4 kasa koyuyordu.

**Çözüm:** [Zorluk puanı](/crate-shift/levels#zorluk-puani) kasaların birbirine ne kadar engel olduğunu ölçüyor. Üretici bu puanı yükselterek arıyor. Eski bölümlerin en yükseği 27 puan, yenileri 27–94.

> [!IMPORTANT]
> **Ders:** Bir ölçüye güvenmeden önce uçtaki örneklere bakılmalı. En zor sayılan bölümü bir kez oynamak yanlış ölçüyü hemen gösterirdi.

## C14 · Hedefin içinde koyu leke {#c14}

**Tarih:** 24 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #17)

**Belirti:** Low-poly stilde, 10. bölümün (`cs-10`) ilk hedefinde parlamanın içinde koyu, kenarı tırtıklı bir leke vardı. Ölçünce 16. bölümde (`cs-16`) iki hedefte daha çıktı.

**Kök neden:** Pürüzlü zeminin köşeleri rastgele oynuyor ve en fazla 0,0225 yüksekliğe çıkıyor. Hedefin parlaması ise 0,02 yükseklikte duran düz bir katmandı. 102 hedefin 3'ünde karonun ortası bu katmanı deliyordu.

**Çözüm:** Parlama 0,03'e çıkarıldı (`HALO_HEIGHT`). Yeni bir test, bütün bölümlerde ve iki stilde zeminin parlamanın altında kaldığını kontrol ediyor.

> [!IMPORTANT]
> **Ders:** Zemine yatan bir katmanın yüksekliği, zeminin en yüksek noktasına göre seçilmeli. Zeminin pürüzü (`rough`) artarsa bu yükseklik de artmalı.

## C13 · Son kasanın efektleri görünmüyor {#c13}

**Tarih:** 22 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #10)

**Belirti:** Bölümü bitiren kasa hedefe oturunca halka ve kıvılcım hiç çıkmıyordu. Diğer kasalarda çıkıyordu.

**Kök neden:** Bölüm bitince "En iyi" etiketi hemen gösteriliyordu. Etiket başlığı 5 piksel uzatıyor, tahta alanı küçülüyor, boyut değişince de sahne baştan çiziliyordu. Yeni çizim, süren bütün animasyonları siliyordu.

**Çözüm:** Etiket artık bölüm sonu paneliyle birlikte, efektler bittikten sonra güncelleniyor. Tahta yüksekliği hamleden önce, efekt sırasında ve panelden sonra ölçülerek doğrulandı.

> [!IMPORTANT]
> **Ders:** Tahtanın çevresindeki her yerleşim değişikliği tahtayı yeniden çizdirir. Animasyon sürerken çevredeki öğelerin boyutu değişmemeli.

## C12 · Mor temada kilitli kart yazısı ve hedefteki kasa zor seçiliyor {#c12}

**Tarih:** 19 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #8)

**Belirti:** Yeni tema taslakları hazırlanırken şimdiki mor tema da aynı kontrollerden geçirildi ve iki kontrolden kaldı. Kilitli kartlardaki bölüm adlarının kontrastı 3.3:1'di, metin için en az 4.5:1 gerekir. Kasa ile hedefteki kasa arasındaki açıklık farkı ise sadece 1.1:1'di.

**Kök neden:** Renkler göz kararıyla seçilmişti, ölçülmemişti. Hedefteki kasa sadece tonla ayrılıyordu: pembeden yeşile. Renk körlüğü olan bir oyuncu, kasanın hedefe oturduğunu bu yüzden zor fark eder.

**Çözüm:** Mor tema kaldırıldı. Yerine gelen dört tema bu ölçümlerden geçerek seçildi. Ölçümler `theme.test.ts` içinde otomatik test oldu, yeni bir tema da onlardan geçmek zorunda.

> [!NOTE]
> **Ders:** Renk seçimi de ölçülebilir. Kontrastı test etmek, "beğenilmedi" gibi belirsiz bir geri bildirimin arkasındaki somut nedeni bulmayı kolaylaştırır.

## C11 · Renkler üç ayrı dosyada tekrar ediyor {#c11}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #7)

**Belirti:** Aynı renkler `render/textures.ts` (Phaser), `ui/thumbnail.ts` (kart önizlemeleri) ve `style.css` (arayüz) içinde ayrı ayrı yazılı.

**Kök neden:** Önizlemeler sonradan eklendi ve renkler kopyalandı.

**Çözüm:** Renkler `src/theme.ts` dosyasında toplandı. Phaser karoları ve önizlemeler bu dosyayı import ediyor. CSS değişkenleri build sırasında bir Vite plugin'iyle `index.html`'e yazılıyor. Manifest rengi de `vite.config.ts` içinde aynı dosyadan okunuyor. Bulunan dördüncü kopya buydu. `theme.test.ts`, başka bir dosyaya renk kodu yazılırsa testi kırıyor.

> [!NOTE]
> **Ders:** Aynı değer ikinci bir yere kopyalandığı anda tek kaynağa taşımak en ucuz yoldur. Bir test de tekrar dağılmasını engeller.

## C10 · Offline ve ana ekrana ekleme doğrulanmadı {#c10}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Doğrulama bekliyor

**Belirti:** Service worker, test için kullanılan uygulama içi tarayıcıda kaydolmuyor. Bu yüzden offline çalışma test edilemedi.

**Kök neden:** Tarayıcı panelinin bir sınırı, kodla ilgili değil. Ayrıntı: [Sorunlar R2](/issues#r2).

**Çözüm:** iPhone'da Safari → Paylaş → Ana Ekrana Ekle, sonra uçak modunda açarak doğrulanacak.

## C9 · Bölüm sonu panelinde odak yanlış butonda {#c9}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #4)

**Belirti:** Bölüm bitince klavye odağı "Sonraki bölüm" yerine "Bölümler" butonuna gidiyordu. Klavyeyle oynayan biri Enter'a basınca listeye dönüyordu.

**Kök neden:** `querySelector('.primary, .btn')` belgedeki **ilk eşleşen** öğeyi döndürür, seçicideki sıraya bakmaz. "Bölümler" butonu önce geldiği için o seçildi.

**Çözüm:** Önce `.primary` aranıyor, yoksa "Bölümler" butonu odaklanıyor.

> [!IMPORTANT]
> **Ders:** Virgülle ayrılmış seçicilerde öncelik sırası yoktur, belge sırası geçerlidir.

## C8 · Önceki skorlar görünmüyor {#c8}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #4)

**Belirti:** Bitirilmiş bir bölüme dönünce önceki en iyi skor hiçbir yerde görünmüyordu. Skor sadece bölüm sonu panelinde çıkıyordu.

**Çözüm:** Oyun ekranında sayaçların yanına "En iyi: 23 hamle · 4 itme" rozeti ve bölüm kartlarına en iyi skor eklendi. Rekor kırılınca panelde "Yeni rekor" yazıyor.

> [!NOTE]
> İlk taslakta kartlarda "23 · 4" yazıyordu ve ne anlama geldiği anlaşılmadı. Skor yazıyla gösterilmeye karar verildi.

## C7 · Ana ekrana geri dönülemiyor {#c7}

**Tarih:** 18 Aralık 2026 · **Önem:** Yüksek · **Durum:** Çözüldü (PR #4)

**Belirti:** Oyuna girdikten sonra ana ekrana dönülemiyordu.

**Kök neden:** İki ayrı eksik vardı:

1. Oyun ekranındaki geri butonu sadece "‹" işaretiydi ve fark edilmiyordu.
2. Bölüm listesinden bütün oyunların listelendiği portala giden bir yol yoktu. Telefonun geri tuşu da uygulamadan çıkıyordu.

**Çözüm:**

- Yazılı "‹ Bölümler" butonu.
- Bölüm açılırken tarayıcı geçmişine bir kayıt ekleniyor (`history.pushState`). Geri tuşu bölüm listesine döndürüyor.
- Bölüm listesinde "‹ Oyunlar" bağlantısı. Kurulu uygulamada gizli, çünkü portal uygulamanın dışında kalıyor ve Safari'yi açardı.

## C6 · Masaüstünde bölüm seçimi kaydırma istiyor {#c6}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #4)

**Belirti:** Masaüstünde bölüm seçimi telefon ekranı gibi görünüyordu ve dikey kaydırma çıkıyordu.

**Kök neden:** Kartlar her ekranda 3 sütun ve kareydi. Geniş ekranda kartlar dev boyuta çıkıyordu.

**Çözüm:** Haritalı kartlar ve ekran genişliğine göre 2 / 3 / 4 / 5 sütun. 1280×800 ekranda içerik yüksekliği ekran yüksekliğine eşit, kaydırma yok (ölçülerek doğrulandı).

## C5 · Zemin ve duvar zor ayırt ediliyor {#c5}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #3)

**Belirti:** Zemin `#3C3489`, duvar `#534AB7`. İki mor tonu birbirine çok yakındı.

**Çözüm:** Altı seçenek gösterildi, tuğla duvar seçildi: daha açık mor (`#7F77DD`) ve harç çizgileri. Desen, renk farkı az olsa bile duvarı belli ediyor.

## C4 · Uzun kaydırma birden fazla adım attırıyor {#c4}

**Tarih:** 18 Aralık 2026 · **Önem:** Yüksek · **Durum:** Çözüldü (PR #3)

**Belirti:** iPhone'da uzun kaydırınca adam birden fazla kare ilerliyordu.

**Kök neden:** Hata değil, yanlış bir tasarım kararıydı: Parmak kalkmadan sürüklemeye devam edilirse her 28 pikselde bir adım daha atılıyordu. Bulmacada fazladan bir adım kutuyu köşeye itip bölümü kilitleyebilir.

**Çözüm:** Bir kaydırma = bir adım. Adım 24 pikselde hemen atılıyor, parmak kalkana kadar gerisi yok sayılıyor. Uzun bir koridorda uzun kaydırmayla test edildi: tek adım.

> [!IMPORTANT]
> **Ders:** Bulmaca oyunlarında girdi kesin olmalı. "Kolaylık" diye eklenen otomatik tekrarlar geri alınamayan hatalara yol açabilir.

## C3 · Test haritasında kutu ve hedef sayısı tutmuyordu {#c3}

**Tarih:** 18 Aralık 2026 · **Önem:** Düşük · **Durum:** Çözüldü (PR #1)

**Belirti:** "Hedefteki oyuncu ve kutu" testi `Level has 2 crates but 3 goals` hatasıyla düştü.

**Kök neden:** Hata testteki haritadaydı, kodda değil. Ayrıştırıcı haritayı doğru reddetti.

**Çözüm:** Test haritası düzeltildi.

## C2 · İki bölüm baştan çözülemezdi {#c2}

**Tarih:** 18 Aralık 2026 · **Önem:** Yüksek · **Durum:** Çözüldü (PR #1)

**Belirti:** Çözücü, taslaktaki 8. ve 9. bölüm için anında "çözüm yok" dedi.

**Kök neden:** İki bölümde de bir kutu baştan "ölü karede" duruyordu:

- **Two Halls:** Kutu sağ duvarın dibindeydi. Sola itmek için oyuncunun duvarın içinde durması gerekirdi.
- **Inner Court:** Hedeflere yukarıdan kutu itmek için oyuncunun duvarda durması gerekirdi.

**Çözüm:** Kutu bir kare içeri alındı, üstteki duvar açıldı. Çözücü ikisini de çözdü. Bundan sonra her bölüm testte çözücüyle doğrulanıyor, çözülemeyen bölüm CI'dan geçemez.

> [!TIP]
> Bölüm tasarlarken önce çözücüyü çalıştırın: `levels.test.ts` her bölümü çözüp çözümü oynatarak bitirdiğini kontrol eder.

## C1 · Bir bölümde oyuncu yoktu {#c1}

**Tarih:** 18 Aralık 2026 · **Önem:** Orta · **Durum:** Çözüldü (PR #1)

**Belirti:** Bölümler yüklenirken `Level has no player` hatası. Hangi bölüm olduğu yazmıyordu.

**Çözüm:** Hata mesajına bölüm kimliği eklendi (`Level cs-04: …`), sonra Split Room'a oyuncu eklendi.
