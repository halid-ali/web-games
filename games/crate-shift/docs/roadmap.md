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
4. **Temalar gerçek mekânlara dönüşüyor.** Depo tuğla hangar oldu (PR #30). Sırada Gece için maden, Gündüz için bahçe ya da liman, Orman için yosunlu taşlar ve kütükler fikri var. Kararlaştırılmadı.

## Fikirler

- **Otomatik tema:** Cihaz açık moddayken Gündüz, koyu moddayken Gece. Seçicide beşinci bir seçenek olarak eklenebilir.
- **Kilitlenme uyarısı:** Kutu, hedefe hiç ulaşamayacağı bir köşeye itilirse hafif bir uyarı. Çözücüdeki "ölü kareler" hesabı bunu bugünden yapabiliyor.
- **Yarış modu (çok oyunculu):** İki oyuncu aynı bölümü aynı anda oynar, önce bitiren kazanır. Oyun mantığı değişmeden sunucuda çalışabilir.
- **Bölüm paylaşma:** Bölüm metin formatında olduğu için bağlantıyla paylaşılabilir.

## Mağaza hazırlığı (ileride)

- [ ] Capacitor projesi ve platform katmanının native sürümü (Preferences, Haptics)
- [ ] Test için konan kilit açma dokunuşunu (`unlockAll`) kaldırmak
- [ ] Mağaza ikonları ve ekran görüntüleri
- [ ] Gizlilik politikası (veri toplanmıyor)
- [ ] Apple'ın "sadece web sitesi" reddine karşı native özellikler
