# Crate Shift

Kutu itme bulmacası: Oyuncu ızgarada dört yöne yürür, kutuları sadece **iter**, çekemez. Bütün kutular hedeflere oturunca bölüm biter. Mekanik türün genel kuralı. İsim, bölümler, görseller ve kod tamamen bu projeye ait.

<Badge type="tip">Oynanabilir</Badge> <Badge type="info">120 bölüm</Badge> <Badge type="info">PWA</Badge>

[Oyunu aç →](https://halid-ali.github.io/web-games/crate-shift/)

<StatGrid :items="[
  { label: 'Bölüm', value: 120, icon: 'grid-dots', tone: 'brand' },
  { label: 'Test', value: 651, icon: 'flask', tone: 'tip' },
  { label: 'Çözülen sorun', value: 12, icon: 'circle-check', tone: 'tip' },
  { label: 'Açık sorun', value: 1, icon: 'alert-circle', tone: 'warning' },
]" />

## Dokümanlar

<LinkCards :items="[
  { title: 'Yol haritası', text: 'Sıradaki işler: cihaz testleri, zorluk ayarı, yeni bölümler.', link: '/crate-shift/roadmap', icon: 'map' },
  { title: 'Değişiklikler', text: 'PR #1 ile #16 arasında oyuna neler eklendi.', link: '/crate-shift/changelog', icon: 'history' },
  { title: 'Sorunlar', text: 'Kaydırma, kontrast, navigasyon ve diğerleri: neden ve çözüm.', link: '/crate-shift/issues', icon: 'bug' },
  { title: 'Tasarım', text: 'Altı renk teması, iki 3D stil, madenci usta, efektler ve seçilen taslaklar.', link: '/crate-shift/design', icon: 'palette' },
  { title: 'Teknik yapı', text: 'Katmanlar, veri akışı, çözücü, çizim ve kayıt.', link: '/crate-shift/technical', icon: 'cpu' },
  { title: 'Bölümler', text: '120 bölümün listesi, zorluk puanı ve tasarım kuralları.', link: '/crate-shift/levels', icon: 'grid-dots' },
]" />

## Nasıl oynanır

| Eylem | Telefon | Klavye |
| --- | --- | --- |
| Yürü | Boş kareye dokun ya da kaydır (her kaydırma bir adım) | Ok tuşları, WASD veya tıklama |
| Kutu it | Kaydır ya da yanındaki kutuya dokun | Ok tuşları, WASD veya tıklama |
| Etrafına bak | İki parmakla kaydır, bırakınca öne döner | Trackpad'de iki parmakla kaydır (pusula öne çevirir) ya da fareyle tahtanın yanındaki boşluğu sürükle |
| Geri al | "Geri al" butonu | Z, U veya Backspace |
| Baştan başla | "Baştan" butonu | R |
| İpucu al | "İpucu" butonu | H |
| Kaldığın yerden oyna | Açılışta "Devam" | Aynı |
| Başka bir adaya git | Haritada adaya ya da adına dokun | Adına tıkla |
| Haritaya dön | Geri butonu veya cihazın geri tuşu | Tarayıcının geri tuşu |

## Özellikler

- 3D tahta, iki stil: Low-poly ve Voxel. Oyuncu, ak sakallı ve baretli bir madenci.
- Açılışta temanın mekânında el sallayan madenci. "Devam" kaldığın bölüme götürür.
- Tahta 360 derece döndürülüp her yandan görülebilir.
- Her temanın kendi yaşayan arka planı. Bölümler açılırken kare kare kuruluyor.
- Altı adada 120 özgün bölüm, her ada kendi yerinde oynanır. Her adanın çözülmemiş ilk üç bölümü hep açık.
- Buz: itilen kasa, bir engele çarpana ya da buz bitene kadar kayar.
- Her bölüm için en iyi skor: önce daha az hamle, eşitlikte daha az itme. Oyun ekranında görünür.
- İpucu: sıradaki doğru itmeyi gösterir ya da kaç kez geri almak gerektiğini söyler.
- Bölüm başına 3 yıldız: hamle sayısı en iyi çözüme ne kadar yakınsa o kadar çok.
- Bölüm sonunda ışık dalgası, konfeti ve yıldızlar.
- Yürüme, itme ve çarpma animasyonları. Hedefe oturan kutu renk değiştirir, halka ve kıvılcım saçar.
- Sesler: her kutu melodinin bir notasını çalar. Üç ses seti ve sakin bir müzik var, ikisi de kapatılabilir.
- Köprülerle bağlı adalardan bir harita. Kalkanlar zorluğu gösterir, madenci seçilen adaya yürür.
- Türkçe ve İngilizce arayüz (cihazın diline göre).
- PWA: ana ekrana eklenebilir, offline çalışacak şekilde hazırlandı (gerçek cihazda doğrulama bekliyor, [C10](/crate-shift/issues#c10)).

## Durum

| Alan | Durum |
| --- | --- |
| Oyun mantığı ve çözücü | <Badge type="tip">Tamam</Badge> |
| Çizim, kontroller, kayıt | <Badge type="tip">Tamam</Badge> |
| Duyarlı arayüz | <Badge type="tip">Tamam</Badge> |
| Renk teması | <Badge type="tip">Tamam</Badge> |
| Ses efektleri ve müzik | <Badge type="tip">Tamam</Badge> |
| Mağaza | <Badge type="info">İleride</Badge> |
