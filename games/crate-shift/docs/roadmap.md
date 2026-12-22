# Yol haritası

## Sıradaki işler

| Sıra | İş | Durum | Not |
| --- | --- | --- | --- |
| 1 | Gerçek cihazda doğrulama | <Badge type="warning">Bekliyor</Badge> | Ses, offline, ana ekrana ekleme, Türkçe metinler, "Oyunlar" bağlantısının gizlenmesi |
| 2 | Zorluk ayarı | <Badge type="info">Planlandı</Badge> | Bölümler şu an kolay tarafta. Oynanarak ayarlanacak |
| 3 | Yeni bölümler | <Badge type="info">Planlandı</Badge> | Çözücü her yeni bölümü testte doğruluyor |
| 4 | Oyun hissi paketleri | <Badge type="warning">Sürüyor</Badge> | Aşağıdaki listeye bakın |

## Oyun hissi paketleri {#oyun-hissi}

Oyun doğru çalışıyor ama oyuncuya az tepki veriyordu. Her paket ayrı bir PR.

1. ~~His ve ses~~ Yapıldı (PR #10): olaylar, animasyonlar, efektler, sesler.
2. **Zafer anı:** ışık dalgası, konfeti, 3 yıldız. Çözücü en az itme sayısını zaten biliyor.
3. **Dokunarak yürüme:** boş kareye dokununca oyuncu oraya yürür, kasa itmez. Böylece [C4](/crate-shift/issues#c4)'teki yanlış itme riski doğmaz.
4. **Atmosfer:** gölge, derinlik, temaya özel arka plan, canlı açılış, müzik.
5. **İçerik:** daha çok ve daha zor bölüm, ipucu butonu.
6. **Yeni mekanik:** örneğin buzlu zemin.

## Renk teması ve stil {#renk-temasi}

Mor tema ilk taslaklardan seçilmişti (B stili). Oynandıktan sonra beğenilmedi.

1. ~~Renkler tek bir yerde toplanacak~~ Yapıldı (PR #7): bütün renkler `src/theme.ts` içinde ([C11](/crate-shift/issues#c11)).
2. ~~3–4 renk teması taslağı~~ Yapıldı: dört taslak hazırlandı, dördü de beğenildi. Oyuncu seçiyor, varsayılan Gece (PR #8).
3. ~~Kasa ve duvar stilinin piksel adamla uyumu~~ Yapıldı (PR #9): iki çizim stili, Vektör (varsayılan) ve Yarı piksel. Oyuncu seçiyor.

## Fikirler

> [!TIP]
> **İpucu butonu:** Çözücü zaten var. Oyuncu takıldığında mevcut durumdan bir sonraki doğru hamleyi gösterebilir. Küçük bir iş, büyük bir kolaylık.

- **Otomatik tema:** Cihaz açık moddayken Gündüz, koyu moddayken Gece. Seçicide beşinci bir seçenek olarak eklenebilir.
- **Kilitlenme uyarısı:** Kutu, hedefe hiç ulaşamayacağı bir köşeye itilirse hafif bir uyarı. Çözücüdeki "ölü kareler" hesabı bunu bugünden yapabiliyor.
- **Yarış modu (çok oyunculu):** İki oyuncu aynı bölümü aynı anda oynar, önce bitiren kazanır. Oyun mantığı değişmeden sunucuda çalışabilir.
- **Bölüm paylaşma:** Bölüm metin formatında olduğu için bağlantıyla paylaşılabilir.

## Mağaza hazırlığı (ileride)

- [ ] Capacitor projesi ve platform katmanının native sürümü (Preferences, Haptics)
- [ ] Mağaza ikonları ve ekran görüntüleri
- [ ] Gizlilik politikası (veri toplanmıyor)
- [ ] Apple'ın "sadece web sitesi" reddine karşı native özellikler
