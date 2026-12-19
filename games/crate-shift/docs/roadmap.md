# Yol haritası

## Sıradaki işler

| Sıra | İş | Durum | Not |
| --- | --- | --- | --- |
| 1 | Yeni renk teması | <Badge type="warning">Bekliyor</Badge> | Mevcut mor tema beğenilmedi. Taslaklarla seçilecek |
| 2 | Gerçek cihazda doğrulama | <Badge type="warning">Bekliyor</Badge> | Offline, ana ekrana ekleme, Türkçe metinler, "Oyunlar" bağlantısının gizlenmesi |
| 3 | Zorluk ayarı | <Badge type="info">Planlandı</Badge> | Bölümler şu an kolay tarafta. Oynanarak ayarlanacak |
| 4 | Yeni bölümler | <Badge type="info">Planlandı</Badge> | Çözücü her yeni bölümü testte doğruluyor |
| 5 | Ses efektleri | <Badge type="info">Fikir</Badge> | Adım, itme, bölüm sonu |

## Renk teması (öncelik 1) {#renk-temasi}

Mor tema ilk taslaklardan seçilmişti (B stili). Oynandıktan sonra beğenilmedi. Yapılacaklar:

1. Bütün oyunu kapsayan 3–4 renk teması taslağı: zemin, duvar, kasa, oyuncu, hedef ve arayüz birlikte.
2. Tema seçildikten sonra kasa ve duvar stilinin piksel adamla uyumu da gözden geçirilecek. Şu an adam piksel çizim, kasa ve duvar vektör.
3. ~~Renkler tek bir yerde toplanacak~~ Yapıldı (PR #7): bütün renkler `src/theme.ts` içinde. Her taslak artık sadece bu dosyayı değiştiriyor ([C11](/crate-shift/issues#c11)).

## Fikirler

> [!TIP]
> **İpucu butonu:** Çözücü zaten var. Oyuncu takıldığında mevcut durumdan bir sonraki doğru hamleyi gösterebilir. Küçük bir iş, büyük bir kolaylık.

- **Kilitlenme uyarısı:** Kutu, hedefe hiç ulaşamayacağı bir köşeye itilirse hafif bir uyarı. Çözücüdeki "ölü kareler" hesabı bunu bugünden yapabiliyor.
- **Yarış modu (çok oyunculu):** İki oyuncu aynı bölümü aynı anda oynar, önce bitiren kazanır. Oyun mantığı değişmeden sunucuda çalışabilir.
- **Bölüm paylaşma:** Bölüm metin formatında olduğu için bağlantıyla paylaşılabilir.

## Mağaza hazırlığı (ileride)

- [ ] Capacitor projesi ve platform katmanının native sürümü (Preferences, Haptics)
- [ ] Mağaza ikonları ve ekran görüntüleri
- [ ] Gizlilik politikası (veri toplanmıyor)
- [ ] Apple'ın "sadece web sitesi" reddine karşı native özellikler
