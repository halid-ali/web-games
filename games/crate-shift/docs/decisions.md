# Kararlar

Crate Shift'e özel kararlar. Repo geneli kararlar için: [Kararlar](/decisions/).

| Karar | Düşünülen seçenekler | Seçilen ve neden | PR |
| --- | --- | --- | --- |
| Oyunun adı ve içeriği | Orijinal oyunun adı ve bölümleri | **Crate Shift**, özgün bölümler. Mekanik bir tür, ama ad tescilli ve bölümler başkasının eseri | #1 |
| Çizim ve arayüz ayrımı | Her şeyi Phaser'da çizmek | **Phaser sadece tahta, arayüz DOM.** Keskin yazı, erişilebilirlik, kolay yerleşim | #2 |
| Phaser sürümü (PR #15 ile kalktı) | Phaser 3 | **Phaser 4** (en güncel sürüm 4.3) | #2 |
| Ses (PR #10 ile değişti) | Platform katmanında ses servisi | **Phaser'ın ses yöneticisi.** iOS'ta ilk dokunuşta sesi açma sorununu çözüyor, Capacitor'da da çalışıyor | #2 |
| Piksel figürün keskinliği (PR #15 ile kalktı) | Serbest ölçek | **Kare boyutu 10'un katı**, en yakın komşu filtresi | #2 |
| En iyi skor | Sadece hamle, sadece itme | **Önce hamle, eşitlikte itme** | #2 |
| Bölüm kilitleri (PR #13 ile değişti) | Hepsi açık | **Sırayla açılır.** Zorluk sırasını korur | #2 |
| Dil | Sadece Türkçe | **Cihazın diline göre Türkçe veya İngilizce** | #2 |
| Kaydırma davranışı | Sürüklemeye devam ettikçe adım | **Bir kaydırma = bir adım** ([C4](/crate-shift/issues#c4)) | #3 |
| Duvar görünümü | 6 seçenek | **Tuğla** ([C5](/crate-shift/issues#c5)) | #3 |
| Bölüm seçimi düzeni | Kart ızgarası, liste ve önizleme, haritalı kartlar | **Haritalı kartlar.** Bölüm, haritasından tanınıyor | #4 |
| Skor gösterimi | "23 · 4" | **"23 hamle · 4 itme".** Etiketsiz sayılar anlaşılmadı | #4 |
| Ana sayfa bağlantısı | Her zaman göstermek | **Kurulu uygulamada gizli.** Portal uygulamanın dışında kalıyor | #4 |
| Renk temaları | Tek tema seçmek | **Dört tema, oyuncu seçer.** Hepsi beğenildi. Renkler tek dosyada olduğu için maliyeti küçük, kontrast testi her temayı koruyor | #8 |
| Varsayılan tema | Depo, Gündüz, Orman | **Gece.** Kasa ve hedefteki kasa hem ton hem açıklıkla ayrışıyor (turuncu ve buz mavisi), renk körlüğünde en güvenli ikili | #8 |
| Tema seçici | Ayarlar ekranı, oyun ekranında buton | **Bölüm listesinde palet butonu ve yerleşik `<dialog>`.** Tek ayar için ayrı ekran gereksiz. `<dialog>` odak yönetimini ve Escape'i kendisi yapıyor | #8 |
| Seçilen temanın kaydı | İlerleme kaydının içinde | **Ayrı `settings.v1` anahtarı.** Ayarlar ve ilerleme birbirinden bağımsız değişebilir | #8 |
| Çizim stilleri (PR #15 ile değişti) | Tek stil seçmek; hepsi piksel | **Vektör ve yarı piksel, oyuncu seçer.** İkisi de beğenildi. Şekiller veri olduğu için ikinci stil sadece yeni bir şekil listesi | #9 |
| Varsayılan stil (PR #15 ile değişti) | Yarı piksel | **Vektör.** Karolar ve oyuncu aynı tekniği kullanıyor, karışık görünüm sorununu tamamen çözüyor. Mevcut oyuncular için de en az değişiklik | #9 |
| Şekillerin kaynağı (PR #15 ile değişti) | Phaser ve SVG için ayrı çizim kodu | **`sprites.ts` içinde saf veri, iki çizici.** Seçicideki önizleme ile tahta hep aynı. Dosya Phaser'a bağlı değil, testle sınırları denetleniyor | #9 |
| Renklerin kaynağı | CSS değişkenleri kaynak olsun, JS onları okusun; değişkenler çalışma anında JS ile eklensin | **`theme.ts` kaynak, CSS değişkenleri build sırasında yazılır.** Testler ve Vite ayarları da okuyabiliyor, ilk açılışta renksiz ekran yok | #7 |
| Ses çıkışı | Phaser'ın ses yöneticisi (#2'deki karar) | **Platform katmanında Web Audio.** Phaser ilk bölüm açılınca başlıyor, menüler ise DOM'da. Phaser ile menülerde ses olmazdı. Bedeli: iOS'ta sesi açma işi artık bizde | #10 |
| Seslerin kaynağı | Ses dosyaları, hazır ses kütüphaneleri | **Kodla üretim** (`audio/synth.ts`). Özgün, indirme yok, offline hazır, testle denetleniyor. Bedeli: ahşap sürtünmesi gerçek kayıt kadar doğal olmayabilir | #10 |
| Efektlerin tetiklenmesi | Çizim, ses ve titreşim state farkını ayrı ayrı bulsun | **Tek olay listesi** (`logic/events.ts`). Üçü aynı olaya tepki veriyor, saf olduğu için test ediliyor | #10 |
| Ses setleri | Tek set seçmek | **Üç set, oyuncu seçer. Varsayılan Retro.** Setler bir dinleme sayfasında karşılaştırıldı. Melodiler ortak olduğu için ek setin maliyeti sadece yeni bir çalgı tanımı | #10 |
| Yıldızların ölçüsü | En az itme | **En az hamle.** En iyi skor da önce hamleye bakıyor. İkisi farklı çözümlerden gelebiliyor: 5. bölümde 26 hamle 8 itme istiyor, en az itme ise 6. İtmeye baksaydı rekor kıran oyuncu yıldız kaybedebilirdi | #11 |
| Yıldız payı | 3 yıldız için tam en iyi çözüm | **%10 pay.** Tek hamle yüzünden yıldız kaçırmak keyif kaçırır | #11 |
| Yıldızların kaydı | Yıldızları ayrıca kaydetmek | **Kayıtlı en iyi hamleden hesaplanır.** Eski kayıtlar da yıldız alıyor, kural değişirse kayıt değişmiyor | #11 |
| Konfeti | Phaser parçacıkları | **Ekranı kaplayan ayrı bir 2D canvas** (`ui/confetti.ts`). Panelin önünde yağması gerekiyor, panel ise Phaser tahtasını örtüyor | #11 |
| Dokunarak yürüme ve kasalar | Yol üstündeki kasayı itmek | **Yürüyüş kasaya hiç dokunmaz.** Sadece yandaki kasa, tek kare itilir. [C4](/crate-shift/issues#c4)'teki istenmeyen itme riski geri gelmiyor | #12 |
| Uzun yürüyüşün state'i | Tek bir "yürü" action'ı, oyuncu hemen hedefte | **Adım adım, bağlı hamleler** (`joined`). Yeni komut oyuncuyu olduğu yerde durduruyor ve atılmayan adımlar sayılmıyor. Geri al yine tek seferde | #12 |
| Yeni bölümlerin kaynağı | Hepsini elle çizmek; hazır koleksiyonlar | **Kendi üreticimiz, seçim elle.** Özgün ve zor bölümler hızla çıkıyor. Hazır koleksiyonlar başkasının eseri. Bedeli: eğlenceyi ölçemiyor, oynayarak ayıklamak gerekiyor | #13 |
| Bölüm kilidi | Sırayla açılır (#2); hepsi açık | **Çözülmemiş ilk üç bölüm açık.** Tek zor bölüm oyunu bitirmiyor, zorluk sırası da korunuyor | #13 |
| Masaüstünde kaydırma | Kaydırmasız liste ([C6](/crate-shift/issues#c6)) | **30 bölümle kaydırma kaçınılmaz.** Onun yerine liste doğru yerde açılıyor | #13 |
| İpucunun bedeli | Yıldız düşürmek; sınırlı sayı | **Ücretsiz ve sınırsız.** Tek kişilik oyunda takılıp bırakmaktansa yardım almak daha iyi | #14 |
| İpucunun izlediği çözüm | En az itme (`solve`) | **En az hamle** (`shortestSolution`). Yıldızlar hamleye bakıyor. Arama da yaklaşık üç kat hızlı çıktı | #14 |
| İpucu hesabının yeri | Ana iş parçacığı | **Web Worker.** Telefonda uzun sürse bile oyun akıcı kalıyor. Worker açılamazsa ana iş parçacığında hesaplanıyor | #14 |
| Derinlik | 2.5D: düz karolara ön yüz ve gölge | **Gerçek 3D.** 2.5D taslaklarda gerçek hacim hissi vermedi | #15 |
| Çizim kütüphanesi | Phaser ile 3D eklentisi | **Three.js.** Phaser 3D çizmiyor. Paket de küçüldü. Bedeli: tween, sahne ve parçacıkları biz yazdık | #15 |
| 3D stiller | Maket, low-poly, voxel, kil, çizgi film, 8-bit, retro konsol, neon | **Low-poly ve voxel, oyuncu seçer.** Her stil her yeni özellikte ayrıca çizildiği için ikide kaldı | #15 |
| Modellerin kaynağı | 3D model dosyaları | **Kodla kurulan şekiller.** Özgün, indirme yok, tema renklerini kullanıyor. Animasyon da eklemlere verilen açılarla hesaplanıyor | #15 |
| Bekleyen adımlar | Animasyonu yarıda kesip hedefe atlamak | **Sıraya alıp hızlandırmak** (`Trail`). Girdi beklemiyor, usta da duvarların içinden kestirme gitmiyor | #15 |
| Müzik parçası | Sakin, Meraklı, Ritimli | **Sakin.** Düşünürken uzun süre dinleniyor | #16 |
| Müziğin başlangıcı | Kapalı | **Açık ve kısık.** Kapalı gelse çoğu oyuncu varlığını fark etmezdi. Bedeli: kendi müziğini dinleyende ikisi üst üste biner, nota butonu bunun için | #16 |
| Ses butonlarının anlamı | Efekt ve müzik ayrı ayrı | **Hoparlör her şeyi, nota sadece müziği kapatır.** Hoparlöre basıp müzik duymak şaşırtıcı olurdu. Bedeli: efektsiz müzik dinlenemiyor | #16 |
| Müziğin hesaplandığı yer | Açılışta, diğer seslerle | **Web Worker.** 27 saniyelik döngü bilgisayarda bile 0,4 saniye sürüyor, ana iş parçacığında menüyü dondururdu | #16 |
| Arka plan | 3D sahnenin içinde | **Ayrı bir 2D canvas** (`ui/backdrop.ts`). Menülerin arkasında da görünüyor ve kendi hızında (saniyede 20 kare) çalışıyor | #16 |
| Zorluğun ölçüsü | En az itme sayısı (#13) | **Kasaların birbirine ne kadar engel olduğu** ([puan](/crate-shift/levels#zorluk-puani)). İtme sayısı mesafeyi ölçüyordu: en zor sayılan bölümde kasalar dümdüz hedefe gidiyordu | #18 |
| Bölüm kilidi | Baştan sona tek sıra (#13); hepsi açık | **Her grubun çözülmemiş ilk üç bölümü açık.** İyi bir oyuncu kolay bölümleri bitirmeden zorlara geçebiliyor | #18 |
| Yeni bölümlerin sayısı | Tek seferde 100 bölüme çıkmak | **Önce 30 zor bölüm, oynandıktan sonra gerisi.** Zorluk yalnızca oynanarak doğrulanabiliyor, yanlış ayar 70 bölüme birden yayılmasın | #18 |
| Test için kilit açma | Ayarlarda anahtar; adreste parametre | **Başlığa 5 kez dokunmak.** Oyuncu görmüyor. Ana ekrana eklenmiş uygulamada adres çubuğu olmadığı için parametre orada çalışmazdı. Geçici, mağaza sürümünden önce kalkacak | #19 |
| Son 40 bölümün zorluğu | Bütün aralığa eşit yaymak | **Çoğu 28–57 puan.** Oynanan 27 ve 34 puanlık bölümler yeterince zor bulundu | #19 |
| Buzda ne kayar? | Usta da kaysın | **Yalnızca kasalar.** Usta da kaysa dokunulan kareye gitmek ve kaydırma başına bir adım kuralı bozulurdu | #21 |
| Buzlu bölümlerin yeri | Zorluğa göre diğerlerinin arasına | **Sonda kendi grubu (Buzhane).** Kural kolay bölümlerle öğretiliyor, diğer bölümlerin numaraları kaymıyor | #21 |
| Buzun rengi | Soluk beyaz | **Temaya göre orta tonda mavi, üstünde beyaz ışık çizgileri.** Beyaza yakın buzda açık renkli hedefler kayboluyordu, kontrast testi bunu denetliyor | #21 |
| Tahtayı döndürme hareketi | Boşlukta tek parmakla kaydırmak | **İki parmak.** Boşlukta kaydırmak bugün ustayı yürütüyor ve başparmağın en rahat yeri orası. Farede çakışma olmadığı için boşluğu sürüklemek yetiyor | #25 |
| Döndürülen tahta | Bırakıldığı açıda kalmak | **Bırakınca öne döner.** Başka açıda "sağa kaydır" nereye gider belirsiz olurdu, oyuncunun aklındaki harita da bozulurdu | #25 |
| Trackpad'de dönük kalan tahta | Süre dolunca dönmek; imleç oynayınca dönmek; dönükken de oynamak | **Pusula butonu.** Trackpad parmakların kalktığını bildirmiyor. Pusula hem tahtanın dönük olduğunu hem önün yönünü gösteriyor. Dönükken oynamak, 45 derecede "sağ"ı belirsiz bırakırdı | #25 |
| Dönükken yapılan hamle | Kamerayı 0,3 saniyede çevirmek | **Kamera sakin döner, adım onu bekler.** Hızlı dönüş yön duygusunu bozuyordu. Bedeli: tam arkadan bakarken ilk adım yaklaşık bir saniye geç görünüyor | #25 |
| Adım sesinin anı | Hamleyle birlikte hemen; yalnızca iki ritmi eşitlemek | **Ayak yere basınca.** Ses her hızda ve her rotada adıma uyuyor. Bedeli: tek adımda ses, tuştan yaklaşık 90 ms sonra geliyor | #27 |
| Hedefin şekli | Halka; her temaya ayrı bir işaret | **Dört köşeli park yeri, bütün temalarda.** Halka, ustanın altında kayboluyordu. Hedef bir oyun işareti olduğu için temaya göre değişmiyor | #28 |
| Buzun görünüşü | Parlak karolar, üstünde beyaz çizgiler | **Tek parça donmuş su.** Karolar buzdan çok cama ya da fayansa benziyordu. Kareler arasındaki ince çizgi kaldı, çünkü oyuncu kayma mesafesini sayıyor | #29 |
| Depo'nun mekânı | Raf koridoru, konteyner limanı | **Tuğla hangar.** "Depo" adını koruyor, yaşlı madenciye yakışıyor ve iki stilde de net okunuyor. Raflar Voxel'de şeritlere karışıyordu, liman ise bir bina değil | #30 |
| Mekânın çizimi | Düz yüzeyli maket görünümü | **Oyunun kendi stilleri.** Maket temizdi, ama Low-poly seçen oyuncu temayı değiştirince çizim tarzı da değişirdi | #30 |
| Tahtanın çevresi | Canlı 3D çevre; düz 2D manzara | **Tahtanın kamerasıyla çekilen durgun bir resim.** 3D çevre gözü bulmacadan çekiyordu ve voxel'de iki kattan ağırdı, 2D manzaranın bakış açısı tahtaya uymuyordu. Bedeli: dönerken resim her karede yeniden çiziliyor | #32 |
| Çevrenin çizimi | Yalnızca bulanık; boya kalemi; suluboya; çocuk çizimi | **Pastel.** Yumuşak ve elle yapılmış duruyor. Bedeli: küçük eşyalar zor tanınıyor | #32 |
| Resmin koyuluğu | Temaya göre ayrı (%10–65) | **Her temada %65.** Tahta en net böyle ayrılıyor. Koyu temaların resmi telefonda zor seçilebilir, iPhone'da denendikten sonra yeniden bakılacak ([açık nokta](/crate-shift/roadmap#cevre)) | #32 |
| Depo'nun duvarları | Kameraya bakan duvarı gizlenen büyük bir salon | **Duvarsız, geniş bir depo.** Diğer temalar gibi açık, dönerken hiçbir şey gizlenmiyor | #32 |
| Tahta dönerken manzara | Tahtayla birlikte dönmek (#32); gölge dahil her şeyin durması | **Manzara durur, yalnızca tahtanın gölgesi döner.** Dönen manzara gözü bulmacadan çekiyordu. Tahtanın havada durduğunu gölge anlatıyor, dursaydı şekli tahtaya uymazdı. Bedeli: resim dönerken yine her karede çiziliyor | #36 |
| Yazıların arkasındaki panel | Yalnızca açık temada (#34) | **Her temada, üstte ve altta birer panel.** Tek tasarım, dört renk. Tema değişince hiçbir şey yer değiştirmiyor | #37 |
| Oyun sırasında tema seçmek | Yalnızca bölüm listesinde (#8) | **Oyun ekranında da palet butonu, aynı pencere.** Oyuncu temayı en iyi oynarken değerlendirir. Yeri müzik butonundan açıldı, müzik anahtarı zaten o pencerede. Bedeli: müziği kapatmak bir dokunuş uzadı | #37 |
| Açılış ekranı | Doğrudan bölüm listesi; adı yazan harf kasaları; yavaşça dönen sıradaki bölüm | **Madenci yakından, temanın mekânında.** Üç oynanabilir taslaktan seçildi. 3D dünya ve usta ilk bakışta görünüyor. Bedeli: bu bakış açısı bölümlerde yok ve oynamak için bir dokunuş daha gerekiyor | #38 |
| "Devam" nereye gider? | Baştan ilk çözülmemiş bölüm | **Son açılan bölüm, çözüldüyse ondan sonraki.** Zor bir gruptan başlayan oyuncu kolay bölümlere geri atılmıyor | #38 |
| Bölüm seçimi | Tek uzun liste; duraklar arasında gezilen ekranlar; mekân resimli kartlar | **Köprülerle bağlı adalar.** Üç oynanabilir taslaktan seçildi. Oyuncu yolunu ve kalanını bir bakışta görüyor. Bedeli: bir adanın bölümlerini görmek için bir dokunuş daha gerekiyor, kartta en iyi skor yok | #41 |
| Ada adları | Seviye adları (Usta, Efsane) | **Yer adları, zorluk ayrı bir kalkanda.** Depo ve Buzhane bir yeri, diğerleri bir seviyeyi anlatıyordu | #41 |
| Varsayılan tema | Gece | **Yolculuk: her ada kendi yerinde.** Eski kayıtta Gece yazıyorsa seçilmemiş sayılır, çünkü eski varsayılan her kayda yazılıyordu. Bedeli: Gece'yi bilerek seçmiş olan bir kez daha seçer | #41 |
