# Yol haritası

Repo geneli için durum, sıradaki işler ve açık kararlar. Oyunlara özel işler kendi yol haritalarındadır, örneğin [Crate Shift yol haritası](/crate-shift/roadmap).

## Durum

| Aşama | Durum | Not |
| --- | --- | --- |
| Monorepo, CI ve ortak paket (`core`) | <Badge type="tip">Tamam</Badge> | PR #1 |
| İlk oyun yayında (Crate Shift) | <Badge type="tip">Tamam</Badge> | PR #2–#4 |
| GitHub Pages yayını | <Badge type="tip">Tamam</Badge> | Her `main` merge'ünde otomatik |
| Doküman sitesi | <Badge type="tip">Tamam</Badge> | PR #5 |
| Gerçek cihazda offline ve kurulum doğrulaması | <Badge type="warning">Bekliyor</Badge> | Uygulama içi tarayıcı service worker'ı engelliyor |
| Mağaza (Capacitor) | <Badge type="info">İleride</Badge> | Tasarım buna hazır, şimdilik hedef değil |
| Çok oyunculu mod | <Badge type="info">İleride</Badge> | Saf oyun mantığı sunucuda da çalışabilecek şekilde yazıldı |

## Sıradaki işler

1. **Crate Shift renk teması:** Mevcut mor tema beğenilmedi. Yeni tema için taslaklar hazırlanacak. Ayrıntı: [Crate Shift yol haritası](/crate-shift/roadmap).
2. **Gerçek cihaz kontrolü:** iPhone'da ana ekrana ekleme, uçak modunda açılma, Türkçe metinler ve kurulu uygulamada "Oyunlar" bağlantısının gizlenmesi.
3. **İkinci oyun:** Tür ve fikir henüz seçilmedi. Bulmaca ya da aksiyon, tek oyunculu başlayıp ileride çok oyunculuya açılabilecek bir oyun.
4. **Ortak kodu büyütmek:** İkinci oyunda gerçekten tekrar eden parçalar (ekran ölçekleme, ses, ilerleme kaydı) `packages/core` altına alınacak. İlk oyunda erken soyutlama yapılmadı.

## Açık kararlar

| Konu | Seçenekler | Not |
| --- | --- | --- |
| Crate Shift yeni renk teması | Taslaklarla seçilecek | Oyunun tema seçimi doküman sitesinden bağımsız |
| İkinci oyunun türü | Bulmaca, aksiyon, hafif 3D | 3D gerekiyorsa Three.js |
| Ses efektleri | Phaser ses yöneticisi | iOS'ta ilk dokunuşta ses açma sorununu Phaser çözüyor |

## Bilinen teknik borç

- GitHub Pages sayfaları 10 dakikaya kadar önbellekte tutuyor. Deploy sonrası eski sürüm görülebilir. Ayrıntı: [Sorunlar](/issues#r3).
- Phaser paketi gzip'li yaklaşık 420 KB. Şimdilik kabul edilebilir, ileride sadece kullanılan parçalar paketlenebilir.
- `npm ci` sırasında dolaylı bir bağımlılık (`glob`) eski sürüm uyarısı veriyor. Bizim kodumuzdan değil.
