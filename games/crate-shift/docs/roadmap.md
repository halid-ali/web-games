# Yol haritası

## Sıradaki işler

| Sıra | İş | Durum | Not |
| --- | --- | --- | --- |
| 1 | Gerçek cihazda doğrulama | <Badge type="warning">Sürüyor</Badge> | iPhone'da oynandı, sorun görülmedi. Offline ve ana ekrana ekleme ayrıca doğrulanacak ([C10](/crate-shift/issues#c10)) |
| 2 | Zorluk ayarı | <Badge type="warning">Sürüyor</Badge> | İlk 30 bölüm kolay bulundu, zor bölümler eklendi (PR #18). İkisi oynandı ve beğenildi, üst gruplar oynanacak |
| 3 | 100 bölüme tamamlama | <Badge type="tip">Tamam</Badge> | 40 bölüm daha, PR #19 |
| 4 | Oyun hissi paketleri | <Badge type="tip">Tamam</Badge> | Aşağıdaki listeye bakın |

## Oyun hissi paketleri {#oyun-hissi}

Oyun doğru çalışıyor ama oyuncuya az tepki veriyordu. Her paket ayrı bir PR.

1. ~~His ve ses~~ Yapıldı (PR #10): olaylar, animasyonlar, efektler, sesler.
2. ~~Zafer anı~~ Yapıldı (PR #11): ışık dalgası, konfeti, 3 yıldız.
3. ~~Dokunarak yürüme~~ Yapıldı (PR #12): boş kareye dokununca yürür, yandaki kasaya dokununca iter.
4. ~~Atmosfer~~ Yapıldı: 3D tahta ve usta (PR #15), arka planlar, canlı açılış ve müzik (PR #16).
5. ~~İçerik~~ Yapıldı: 20 yeni bölüm (PR #13) ve ipucu butonu (PR #14).
6. ~~Yeni mekanik: buz~~ Yapıldı: kural, görünüm ve ses (PR #21), 20 bölümlük Buzhane (PR #22). Zorluğu oynanarak doğrulanacak.

## Renk teması ve stil {#renk-temasi}

Mor tema ilk taslaklardan seçilmişti (B stili). Oynandıktan sonra beğenilmedi.

1. ~~Renkler tek bir yerde toplanacak~~ Yapıldı (PR #7): bütün renkler `src/theme.ts` içinde ([C11](/crate-shift/issues#c11)).
2. ~~3–4 renk teması taslağı~~ Yapıldı: dört taslak hazırlandı, dördü de beğenildi. Oyuncu seçiyor, varsayılan Gece (PR #8).
3. ~~Kasa ve duvar stilinin piksel adamla uyumu~~ Yapıldı (PR #9): iki çizim stili, Vektör (varsayılan) ve Yarı piksel. PR #15'te yerlerini Low-poly ve Voxel aldı.
4. ~~Temalar gerçek mekânlara dönüşecek~~ Yapıldı: Depo tuğla duvarlarını (PR #30) ve çevresini (PR #32), Gece kampını (PR #33), Gündüz çayırını (PR #34), Orman kendi ormanını (PR #35) aldı. Ayrıntılar: [Çizilmiş çevre](#cevre).

## Çizilmiş çevre {#cevre}

Tahta bir yerin üstünde asılı duruyor, o yer pastel bir resim olarak çiziliyor. Görünüş oynanabilir taslaklarla seçildi. Her tema ayrı bir PR.

| Sıra | Tema | Çevre | Aynı PR'daki diğer değişiklikler | Durum |
| --- | --- | --- | --- | --- |
| 1 | Depo | Duvarsız, raflı geniş depo | Ortak altyapı | <Badge type="tip">Tamam</Badge> PR #32 |
| 2 | Gece | Orman açıklığında kamp: çadırlar, ateş, göle yansıyan ay | Kristaller yerine çevresini aydınlatan fenerler, kırmızı gömlek | <Badge type="tip">Tamam</Badge> PR #33 |
| 3 | Gündüz | Nehirli çayır | Hedefteki kasa fosforlu yeşil, hedef daha canlı, yazıların arkasına panel | <Badge type="tip">Tamam</Badge> PR #34 |
| 4 | Orman | Kütükler ve mantarlar arasında çam ormanı | Yosunlu duvarlar, kırmızı kasa | <Badge type="tip">Tamam</Badge> PR #35 |
| 5 | Buz | Karlı düzlük: donmuş nehir, iglolar, buz sivrileri | Yeni tema, karlı duvarlar, mor hedef | <Badge type="tip">Tamam</Badge> PR #39 |
| 6 | Maden | Yerin altı: raylar, altın dolu arabalar, ahşap direkler | Yeni tema, fenerli gri taş duvarlar | <Badge type="tip">Tamam</Badge> PR #40 |

**Açık noktalar**

- **Resmin koyuluğu:** Her temada %65. Telefonda koyu temaların resmi zor seçilebilir. iPhone'da denendikten sonra gerekirse açılacak. Değer: `place/picture.ts` içinde `DARKNESS`.
- **iPhone'da akıcılık:** Resim bölüm açılırken ve tahta dönerken çiziliyor. Gerçek telefonda henüz ölçülmedi. Bakılacak yerler: büyük bir bölümün açılışı ve tahtayı iki parmakla çevirmek.

## Tasarım önerileri {#tasarim}

25 Aralık 2026'da oyuna ilk kez gören bir oyun tasarımcısı gözüyle bakıldı. Temalar aynı kaya dünyasının renk değişimi gibi duruyordu, açılışta da 3D dünya ve madenci hiç görünmüyordu. Öneriler önem sırasıyla:

| Sıra | Öneri | Durum |
| --- | --- | --- |
| 1 | **Renk hatalarını düzeltmek:** Hedef rengi yalnızca hedefe ait olsun, kasa her temada duvardan ayrılsın | <Badge type="tip">Tamam</Badge> Kasa ve duvar PR #30, hedef rengi PR #33, #34 ve #35 |
| 2 | **Temaları gerçek yerlere çevirmek** | <Badge type="tip">Tamam</Badge> Depo (PR #30, #32), Gece (PR #33), Gündüz (PR #34), Orman (PR #35). [Açık noktalar](#cevre) iPhone testini bekliyor |
| 3 | **Temaları bölüm gruplarına bağlamak:** Oyuncu ilerledikçe yeni bir yere varır, Buzhane kendi buz temasını alır. Elle seçmek yine mümkün | <Badge type="info">Öneri</Badge> |
| 4 | **Açılış ekranı:** 3D sahnede madenci, logo ve "Devam" butonu | <Badge type="tip">Tamam</Badge> PR #38 |
| 5 | **Sunumu toparlamak:** 3D tema resimleri, karakterli bir başlık yazısı, sonuç panelinde sevinen madenci | <Badge type="warning">Sürüyor</Badge> Başlık yazısı logoyla geldi (PR #38) |

**Mekân fikirleri**

Gece, Gündüz ve Orman'ın yeri seçildi ([Çizilmiş çevre](#cevre)). Açıkta kalan fikir:

- ~~**Maden:** Raylar, altın dolu bir araba, fenerler.~~ Yapıldı (PR #40).

> [!NOTE]
> Bunlar öneri, karar değil. Görünüşü değiştiren her iş önce oynanabilir bir taslakla başlar.

## Fikirler

- **Otomatik tema:** Cihaz açık moddayken Gündüz, koyu moddayken Gece. Seçicide beşinci bir seçenek olarak eklenebilir. Temalar bölüm gruplarına bağlanırsa ([Tasarım önerileri](#tasarim)) buna gerek kalmayabilir.
- **Kilitlenme uyarısı:** Kutu, hedefe hiç ulaşamayacağı bir köşeye itilirse hafif bir uyarı. Çözücüdeki "ölü kareler" hesabı bunu bugünden yapabiliyor.
- **Yarış modu (çok oyunculu):** İki oyuncu aynı bölümü aynı anda oynar, önce bitiren kazanır. Oyun mantığı değişmeden sunucuda çalışabilir.
- **Bölüm paylaşma:** Bölüm metin formatında olduğu için bağlantıyla paylaşılabilir.

## Mağaza hazırlığı (ileride)

- [ ] Capacitor projesi ve platform katmanının native sürümü (Preferences, Haptics)
- [ ] Test için konan kilit açma dokunuşunu (`unlockAll`) kaldırmak
- [ ] Mağaza ikonları ve ekran görüntüleri
- [ ] Gizlilik politikası (veri toplanmıyor)
- [ ] Apple'ın "sadece web sitesi" reddine karşı native özellikler
