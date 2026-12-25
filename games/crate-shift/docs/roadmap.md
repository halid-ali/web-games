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
4. **Temalar gerçek mekânlara dönüşüyor.** Depo tuğla hangar oldu (PR #30). Diğerleri için: [Tasarım önerileri](#tasarim).

## Tasarım önerileri {#tasarim}

25 Aralık 2026'da oyuna ilk kez gören bir oyun tasarımcısı gözüyle bakıldı. Temalar aynı kaya dünyasının renk değişimi gibi duruyordu, açılışta da 3D dünya ve madenci hiç görünmüyordu. Öneriler önem sırasıyla:

| Sıra | Öneri | Durum |
| --- | --- | --- |
| 1 | **Renk hatalarını düzeltmek:** Hedef rengi yalnızca hedefe ait olsun, kasa her temada duvardan ayrılsın | <Badge type="warning">Sürüyor</Badge> Kasa ve duvar tamam (PR #30) |
| 2 | **Temaları gerçek yerlere çevirmek** | <Badge type="warning">Sürüyor</Badge> Depo tamam (PR #30) |
| 3 | **Temaları bölüm gruplarına bağlamak:** Oyuncu ilerledikçe yeni bir yere varır, Buzhane kendi buz temasını alır. Elle seçmek yine mümkün | <Badge type="info">Öneri</Badge> |
| 4 | **Açılış ekranı:** 3D sahnede madenci, logo ve "Devam" butonu | <Badge type="info">Öneri</Badge> |
| 5 | **Sunumu toparlamak:** 3D tema resimleri, karakterli bir başlık yazısı, sonuç panelinde sevinen madenci | <Badge type="info">Öneri</Badge> |

**Renklerden kalanlar**

- **Gece:** Ustanın gömleği hedefle aynı renk, kristaller de ona yakın.
- **Gündüz:** Hedef, hedefteki kasa ve çalılar yeşil. Kasa hedefe oturunca parlamıyor, koyulaşıyor.
- **Orman:** Kasanın hedefe oturması en az burada belli oluyor.

**Mekân fikirleri**

- **Gece:** Maden. Raylar, cevher damarları, fenerler.
- **Gündüz:** Bahçe ya da liman. Çit, çiçekler, açık renkli taş.
- **Orman:** Yosunlu taş, kütükler, mantarlar.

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
