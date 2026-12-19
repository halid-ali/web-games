# Yol haritası

## Sıradaki işler

| Sıra | İş | Durum | Not |
| --- | --- | --- | --- |
| 1 | Piksel adam ve kasa / duvar stil uyumu | <Badge type="info">Planlandı</Badge> | Temalar seçildi (PR #8). Sıradaki görsel iş bu |
| 2 | Gerçek cihazda doğrulama | <Badge type="warning">Bekliyor</Badge> | Offline, ana ekrana ekleme, Türkçe metinler, "Oyunlar" bağlantısının gizlenmesi |
| 3 | Zorluk ayarı | <Badge type="info">Planlandı</Badge> | Bölümler şu an kolay tarafta. Oynanarak ayarlanacak |
| 4 | Yeni bölümler | <Badge type="info">Planlandı</Badge> | Çözücü her yeni bölümü testte doğruluyor |
| 5 | Ses efektleri | <Badge type="info">Fikir</Badge> | Adım, itme, bölüm sonu |

## Renk teması {#renk-temasi}

Mor tema ilk taslaklardan seçilmişti (B stili). Oynandıktan sonra beğenilmedi.

1. ~~Renkler tek bir yerde toplanacak~~ Yapıldı (PR #7): bütün renkler `src/theme.ts` içinde ([C11](/crate-shift/issues#c11)).
2. ~~3–4 renk teması taslağı~~ Yapıldı: dört taslak hazırlandı, dördü de beğenildi. Oyuncu seçiyor, varsayılan Gece (PR #8).
3. Kasa ve duvar stilinin piksel adamla uyumu gözden geçirilecek. Şu an adam piksel çizim, kasa ve duvar vektör. Her değişiklik dört temada denenmeli.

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
