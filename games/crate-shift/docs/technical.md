# Teknik yapı

## Dosyalar

```text
games/crate-shift/
├─ index.html, vite.config.ts      Vite ve PWA ayarları (base: './')
├─ pwa-assets.config.ts            ikonlar public/icon.svg'den üretilir
├─ tools/                          bölüm üreticisi ve zorluk puanı (oyuna dahil değil)
└─ src/
   ├─ main.ts                      dil seçimi, platform, App başlatma
   ├─ i18n.ts                      Türkçe ve İngilizce metinler
   ├─ journey.ts                   adalar: bölümleri, yeri, zorluğu
   ├─ progress.ts                  en iyi skorlar, kilitler, kayıt
   ├─ settings.ts                  oyuncu ayarları (renk teması, stil, ses, müzik, ses seti)
   ├─ styles.ts                    iki 3D stilin adları, eski adların çevrilmesi
   ├─ theme.ts                     temalar, kontrast hesabı
   ├─ motion.ts                    "hareketi azalt" ayarı
   ├─ timing.ts                    ses ve animasyonun ortak süreleri
   ├─ audio/
   │  ├─ synth.ts                  ses üretimi: ton, gürültü, yankı
   │  ├─ sound-sets.ts             üç ses seti ve ortak melodiler
   │  ├─ music.ts, music-worker.ts müzik döngüsü, arka planda hesaplanır
   │  └─ game-sounds.ts            olaydan sese
   ├─ logic/                       SAF: çizim ve tarayıcı yok
   │  ├─ level.ts                  bölüm formatı, oyun alanı, görünür duvarlar
   │  ├─ game.ts                   state, action, reduce
   │  ├─ events.ts                 bir hamlede ne oldu: itme, kayma, oturma, çarpma
   │  ├─ hint.ts                   sıradaki doğru itme ya da kaç geri al gerektiği
   │  ├─ path.ts                   en kısa yürüyüş, dokunuşun anlamı
   │  ├─ solver.ts                 BFS çözücü, ölü kareler, en az hamle
   │  ├─ stars.ts                  hamle sayısından yıldız
   │  └─ levels.ts                 120 bölüm, altı grup
   ├─ render/
   │  ├─ board-view.ts             tahtanın dışarıya açık yüzü: göster, güncelle, dokunulan kare
   │  ├─ opening-view.ts           açılış sahnesi: madenci yakından
   │  ├─ world.ts                  zemin, ışık, malzemeler, zafer dalgası
   │  ├─ low-poly.ts, voxel.ts     iki stilin modelleri: zemin, kasa, usta
   │  ├─ carve.ts                  yuvarlak şekilleri küplerle doldurur (Voxel usta)
   │  ├─ worker.ts                 ustanın eklemleri ve hareketleri
   │  ├─ effects.ts                toz, kıvılcım, halka, ipucu oku
   │  ├─ swing.ts                  döndürülen tahtanın öne dönüşü
   │  ├─ trail.ts                  gösterilmeyi bekleyen adımlar
   │  ├─ hall.ts                   tuğla deponun planı ve zemin çizgisi, iki stil için ortak
   │  ├─ hall-low-poly.ts, hall-voxel.ts  deponun duvarları ve üstündeki eşyalar
   │  ├─ wall-things.ts            duvar üstüne ne konacağını seçer, taşa çimen ya da yosun sürer
   │  ├─ dress-walls.ts            temanın duvar üstü eşyalarını seçer
   │  ├─ frost.ts                  Buz'da duvarların üstü: kar, karlı çam, buz sivrileri
   │  ├─ undergrowth.ts            Orman'da duvarların üstü: yosun, mantar, eğrelti, kütük
   │  ├─ flowers.ts                Gündüz'de duvarların üstü: çalı, ot, çiçek
   │  ├─ lanterns.ts               fenerli duvarlar: Gece'de çam ve baykuş, Maden'de cevher ve kazma
   │  ├─ map/                      ada haritası
   │  │  ├─ route.ts               adaların yeri, köprüler, iki ada arasındaki yol
   │  │  ├─ islands.ts             her adanın üstündekiler
   │  │  └─ map-view.ts            haritanın sahnesi, yürüyen usta, etiketlerin yeri
   │  ├─ place/                    tahtanın altındaki yer
   │  │  ├─ depot.ts               deponun planı: raflar, eşyalar, lambalar, çizgiler
   │  │  ├─ camp.ts, camp-things.ts  gece kampının planı ve eşyaları
   │  │  ├─ meadow.ts, meadow-things.ts  çayırın planı ve eşyaları
   │  │  ├─ forest.ts, forest-things.ts  ormanın planı ve eşyaları
   │  │  ├─ snowfield.ts, snow-things.ts  karlı düzlüğün planı ve eşyaları
   │  │  ├─ mine.ts, mine-things.ts  madenin planı ve eşyaları
   │  │  ├─ close-up.ts            aynı yerler, içinde duran birinin gözünden
   │  │  ├─ river.ts               kıvrılan çizgi ve ona uzaklık
   │  │  ├─ scatter.ts             ağaç, çalı ve taşları boş yerlere dağıtır
   │  │  ├─ place.ts, parts.ts     bir yerin tarifi, eşyaları iki stilde kurmak
   │  │  ├─ land.ts                zemin, eşyalar ve kıpırdayan ışıklar
   │  │  └─ picture.ts, pastel.ts  yerin resmini çekmek ve tebeşirle çizmek
   │  ├─ ice.ts                    donmuş su: derinlik, çatlaklar, kırağı
   │  ├─ gait.ts                   ustanın ayakları ve yere bastıkları an
   │  ├─ view.ts                   kamera ve dokunulan kareyi bulma
   │  ├─ plan.ts, sculpture.ts     hücrelerin yeri, şekilleri tek modelde birleştirme
   │  └─ preview.ts                stil seçicideki resimler
   └─ ui/
      ├─ app.ts                    ekranlar, durum, navigasyon
      ├─ map-screen.ts             harita ekranı: etiketler, panel, bölüm kartları
      ├─ badge.ts                  zorluk kalkanı (SVG)
      ├─ dom.ts                    HTML öğesi kuran kısa yardımcılar
      ├─ backdrop.ts               temaya özel arka plan (2D canvas)
      ├─ logo.ts                   oyunun adı, SVG harflerle
      ├─ confetti.ts               ekranı kaplayan konfeti (2D canvas)
      ├─ hints.ts, hint-worker.ts  ipucunu arka planda arar
      ├─ skippable.ts              atlanabilen bekleme
      ├─ input.ts                  klavye, kaydırma ve dokunma
      ├─ thumbnail.ts              kartlardaki SVG harita
      └─ icons.ts                  satır içi ikonlar
```

## Veri akışı

```mermaid
sequenceDiagram
  actor K as Oyuncu
  participant I as input.ts
  participant A as App
  participant L as reduce
  participant B as BoardView
  participant S as Platform.storage
  K->>I: kaydırma veya tuş
  I->>A: action: move / undo / restart
  A->>L: reduce(state, action)
  L-->>A: yeni state
  A->>A: eventsFor(önce, action, sonra)
  A->>B: sync(state, events)
  B-->>K: animasyon
  A-->>K: ses ve titreşim
  alt bölüm bitti
    A->>S: saveProgress
    A-->>K: bölüm sonu paneli
  end
```

## Oyun durumu

```ts
interface Position {
  player: number;            // hücre indeksi: y * width + x
  crates: readonly number[]; // sıralı
  moves: number;
  pushes: number;
}

interface GameState {
  level: Level;              // değişmez bölüm verisi
  position: Position;        // şu anki durum
  history: Position[];       // geri al için önceki durumlar
}

type Action =
  | { type: 'move'; dir: 'up' | 'down' | 'left' | 'right'; joined?: boolean }
  | { type: 'undo' }
  | { type: 'restart' };
```

- `reduce` hiçbir şeyi yerinde değiştirmez. Hamle yapılamıyorsa aynı state nesnesini döndürür, arayüz bunu "değişiklik yok" diye anlar.
- `landing` itilen kasanın nerede duracağını söyler. Buz kuralının tek kaynağıdır: oyun, iki çözücü ve üretici aynı fonksiyonu kullanır. Yalnızca zorluk puanındaki geriye arama kuralı tersinden uygular, test ikisini her bölümde karşılaştırır.
- `joined` işaretli hamle uzun bir yürüyüşün devamıdır: `history`'ye yeni kayıt eklemez, bu yüzden "Geri al" bütün yürüyüşü geri alır. Kasa itemez.
- Bölüm bittikten sonra hamle kabul edilmez.
- State JSON'a çevrilebilir. Bu, ileride ağ üzerinden göndermeyi ve kaydetmeyi mümkün kılar.

## Bölüm formatı

| Karakter | Anlam |
| --- | --- |
| `#` | Duvar |
| boşluk, `-`, `_` | Zemin |
| `@` | Oyuncu |
| `+` | Hedefteki oyuncu |
| `$` | Kasa |
| `*` | Hedefteki kasa |
| `.` | Hedef |
| `~` | Buz |
| `o` | Buzdaki hedef |

Ayrıştırıcı şunları reddeder: oyuncu yok ya da birden fazla, kasa yok, kasa ve hedef sayısı farklı, bilinmeyen karakter, oyuncunun haritanın kenarından çıkabildiği açık bölüm.

## Çözücü

`solve(level)` en az **itme** sayısıyla çözümü bulur ve bütün adımları (yürümeler dahil) döndürür.

1. **Arama birimi itmedir:** Her düğüm bir kasa düzeni ve oyuncunun ulaşabildiği bölge. Yürüme adımları düğüm sayılmaz.
2. **Bölge normalleştirme:** Oyuncunun tam yeri değil, ulaşabildiği bölgenin en küçük hücresi anahtara yazılır. Aynı bölgedeki konumlar tek düğüm sayılır.
3. **Ölü kareler:** Hedeflerden geriye doğru "çekme" ile ulaşılabilen kareler hesaplanır. Kasa bunların dışına itilirse bir daha hedefe ulaşamaz, o dal hiç açılmaz. Buzda başka bir kasa durdurabileceği için kaymanın geçtiği her kare canlı sayılır.
4. **Sınır:** 1.000.000 düğümü aşarsa `null` döner.

```mermaid
flowchart LR
  S[Başlangıç] --> Q[Kuyruk]
  Q --> N{Bütün kasalar<br/>hedefte mi?}
  N -- evet --> P[Yolu geri kur:<br/>yürüme + itme]
  N -- hayır --> E[Her kasa ve yön için<br/>geçerli itmeleri dene]
  E --> D{Ölü kare veya<br/>görülmüş durum?}
  D -- evet --> Q
  D -- hayır --> A[Kuyruğa ekle] --> Q
```

Bugünkü 100 bölümün en ağırı bilgisayarda yaklaşık 0,4 saniyede çözülüyor.

## İpucu

`findHint` bulunulan durumdan en az hamleli çözümü arar ve içindeki ilk itmeyi döndürür. Çözüm yoksa geçmişte ikili arama yapar: çözülemeyen bir durum sonradan çözülür hale gelmediği için son çözülebilir an birkaç aramayla bulunur.

`shortestSolution` adım adım genişlik öncelikli arama yapar. Her durum (oyuncu ve kasalar) tek bir sayıya paketlenir, ölü karelere itme hiç denenmez. 100 bölümde rastgele oyun ortası durumlarla ölçüldü: bilgisayarda ipucu en fazla 0,5 saniye, kilitlenmiş bir durumda kaç geri al gerektiğini bulmak en fazla 1,6 saniye sürüyor.

Arama bir Web Worker'da çalışır (`ui/hints.ts`). Süren arama yarıda kesilemediği için yeni bir hamle gelince worker kapatılır. İpucu, oyuncu kasaya yürürken ekranda kalır; itme, geri al ya da baştan onu siler.

## Yıldızlar

`starsFor(hamle, bestMoves)` en iyi çözümle karşılaştırır: en fazla %10 fazlası 3, en fazla %50 fazlası 2, gerisi 1 yıldız. `bestMoves` her bölümün verisinde yazılıdır. Test her değeri `shortestSolution` ile doğrular.

## Bölüm sonu

```mermaid
flowchart LR
  P[Son itme] --> L[Kasa oturur<br/>200 ms]
  L --> K[Tahta kutlar<br/>konfeti, 2,2 sn]
  K --> N[Panel açılır]
  N --> Y[Yıldızlar<br/>300 ms arayla]
  P -. "350 ms sonra dokunma veya tuş" .-> N
```

- Kutlama sürerken tuşlar başka yere gitmez. Yoksa Enter hem kutlamayı atlar hem de yeni açılan paneldeki "Sonraki bölüm" butonuna basardı.
- Basılı tutulan tuş atlama sayılmaz, çünkü son hamleden kalmış olabilir.
- Bölümden çıkılırsa kutlama iptal edilir ve panel açılmaz.

## Çizim

Tahta Three.js ile çizilir. Yazılar, butonlar ve menüler DOM'da kalır: keskin yazı, erişilebilirlik ve kolay yerleşim.

```mermaid
flowchart LR
  A[ui/app.ts] -- "sync(state, events)" --> B[board-view.ts]
  B --> T[trail.ts<br/>bekleyen adımlar]
  T --> W[worker.ts<br/>eklem açıları]
  T --> C[kasalar]
  B --> E[effects.ts]
  L[low-poly.ts<br/>voxel.ts] --> D[world.ts]
  L --> W
  D --> B
```

- **Ölçü:** Bir kare bir birimdir, tahta sahnenin ortasındadır.
- **Modeller kodla kurulur**, dosya yoktur. `Sculpture` yüzlerce küçük renkli şekli tek modelde birleştirir. Böylece bir bölüm, gölgeler dahil, yaklaşık 40 çizim çağrısıyla çizilir. `Voxels` iki küp arasında kalan, hiç görünmeyecek yüzleri atlar.
- **Voxel usta** elle dizilmez. `carve` top, tüp ve kutuları tek bir ızgarada küplere çevirir: yuvarlak yerler yuvarlak kalır, bütün kenarlar hizalanır. Usta yaklaşık 8.300 üçgendir ve bilgisayarda 20 ms'de kurulur.
- **Durum önde, görüntü arkada:** Sayaçlar ve seslerin çoğu hamleyi hemen gösterir. Adım sesi görüntüyü izler. Görüntü, `Trail` içinde bekleyen adımları sırayla oynatır; adım birikirse hızlanır. Girdi bu yüzden hiç beklemez, usta da her kareden geçer.
- **Mekân:** Temanın `walls` değeri duvarları kimin kuracağını seçer: `rock` stilin kendi kayalarını, `brick` tuğla duvarları. `hallPlan` eşyaların yerini iki stil için ortak belirler. Yüksek parçalar yalnızca `quiet` duvarlara konur, test bunu her bölümde denetler.
- **Çevre:** Temanın `place` değeri tahtanın altındaki yeri seçer. `Picture` onu tahtanın kamerasıyla bir kez çizer, bulanıklaştırır, `PASTEL` programıyla yeniden çizer ve sahnenin arka planı yapar. Sonrasında her karede yalnızca tahta çizilir. Resim hep önden çekilir. Tahta dönerken yine her karede yenilenir (`isStale`), ama yalnızca tahtanın gölgesi değiştiği için. Aslında dönen tahta değil kamera olduğundan, gölgeyi düşüren kopya ters yöne döner ve kıpırdayan ışıklar kamerayla birlikte taşınır (`Land.follow`).
- **Çevrenin ışığı** renklere işlenir (`shineOn`), gerçek lamba yoktur. Gece'de duvarlardaki fenerlerin ışığı da tahtaya aynı yolla işlenir. Bedeli: hareket eden usta ve kasalar bu ışığı almaz. Tahtanın gölgesini görünmeyen bir kopyası düşürür, böylece gölge de çizilir. Güneş, gölge resimde kalacak kadar eğilir.
- **Pencereyi dolduran resim:** Çevresi olan temada canvas bütün pencereyi kaplar ve butonların arkasına geçer (`.board.open`). `View.widen` kamerayı büyütür ama tahtayı yerinde bırakır, bu yüzden dokunma hesabı değişmez. Girdi yine yalnızca tahtanın alanındadır.
- **Açılış sahnesi:** `OpeningView` aynı yerleri (`buildLand`), kasaları ve ustayı alçak bir kamerayla, canlı 3D olarak çizer. Gökyüzü arkadaki 2D canvas'tır, zemin ona sislenerek karışır. Kamera `setViewOffset` ile kaydırılır, böylece usta başlık ile butonların arasına oturur ve ufuk düz kalır. Usta beklerken saniyede en fazla 30 kare çizilir. Bir bölüm açılınca sahne grafik belleğiyle birlikte bırakılır, dönünce yeniden kurulur.
- **Ada haritası:** `MapView` bütün adaları tek sahnede çizer. Adaların yeri `route.ts` içinde yalnızca yönle (saat gibi) verilir, köprüler hep aynı uzunlukta olduğu için gerisi hesaplanır. Etiketler HTML'dir, `onMove` her karede yerlerini bildirir. Ekrandan çıkınca sahne grafik belleğiyle birlikte bırakılır: telefonda aynı anda en fazla bir sahne ve tahta durur. Bilgisayarda kurulması yaklaşık 50 ms.
- **Ortak yüzler:** Aynı düzlemde üst üste gelen iki yüz titrer. `apart` böyle kutulardan birini kıl payı büyütür, `sharedFaces` testte hiç kalmadığını denetler ([C27](/crate-shift/issues#c27)).
- **Buz:** `pond` bir yerin kıyıya uzaklığını ve rengini verir. Renk yalnızca yere bağlıdır, bu yüzden desen kareden kareye kesilmeden sürer ve bölüm her açılışta aynı görünür. `facetIce` bundan köşeleri ortak bir yüzey, `cubeIce` küçük küpler kurar.
- **Kayma** tek bir adımdır. `shares` adımın ne kadarında ustanın, ne kadarında yalnız kasanın ilerlediğini hesaplar.
- **Usta:** Her eklem bir gruptur. Eklemlerin yeri stile göre değişir ve modelin yanında durur (`rig`), hareketler ortaktır. `pose` o anki açıları yürüme ve itme ağırlıklarından hesaplar. Ağırlıklar yumuşak değiştiği için hareketler birbirine karışır, tek tek adımlar akıcı bir yürüyüşe dönüşür.
- **Ayaklar:** `Gait` bacakların durumunu gidilen yoldan hesaplar: kare başına bir adım, ama en hızlı 100 ms'de bir. Ayak karenin ortasında yere basar, `onFootstep` bunu bildirir ve adım sesi o anda çalar ([C19](/crate-shift/issues#c19)). İtme ve geri almada adım sesi yoktur, onların kendi sesi var.
- **Zafer dalgası** ekran kartında hesaplanır: zemin tek büyük model olduğu için parçaları JavaScript'ten oynatılamaz.
- **Bölüm açılışı** da ekran kartında hesaplanır. Zemindeki her köşe hangi kareye ait olduğunu bilir (`cell`), kareler ustadan uzaklıklarına göre sırayla büyür. Gölgeler aynı hareketi `customDepthMaterial` ile yapar. İlk hamle `endIntro` ile her şeyi yerine koyar.
- **Kamera:** `View` her ekran oranında ve her yönde bütün tahtayı sığdıran uzaklığı arar. Ön görünüş hemen, diğer yönler (15 derecede bir) ilk gerektiğinde hesaplanır, aradakiler karıştırılır. Çizim alanı pencere kadar geniştir ki tahtanın yanındaki bütün boşluk dönüşe yarasın, tahta ise en fazla 696 piksel genişler.
- **Etrafına bakmak** yalnızca kamerayı oynatır (`look`, `lookAhead`), oyunun durumuna ve yönlere dokunmaz. Öne dönüş (`Swing`) yakından 0,45, tam arkadan 1,3 saniye sürer. Dönükken yapılan hamle hemen sayılır; görüntüsü, sesi ve titreşimi tahta öne yaklaşana kadar (`wait`) bekler, yoksa sağa giden usta ekranda sola yürürdü. Usta her yönden kameraya göre geriye yaslanır ve başıyla oyuncuyu izler.
- **Dokunma:** `pickCell` ekrandaki noktadan bir ışın gönderir, önce kasa ve duvar kutularına, sonra zemine bakar. Görünen neyse o seçilir.
- **Pil:** Hiçbir şey olmazken saniyede en fazla 30 kare çizilir, gölgeler daha seyrek yenilenir. Tahta, bölüm dışında çizilmez.
- **`prefers-reduced-motion`** açıksa efektler, salınım ve bekleme hareketleri yoktur. Kasalar ve usta yine kayar.
- Ekran boyutu değişince sadece kamera ayarlanır, süren animasyonlar devam eder.

Bilgisayarda ölçülen: bir kare yaklaşık 2 ms, yeni bir bölümü kurmak 10–40 ms. Çevresi olan temada kurmak Low-poly'de 65–120, Voxel'de 110–160 ms sürüyor, çünkü yer de kuruluyor. Ardı ardına 12 bölüm açıldığında bellekteki model sayısı değişmiyor.

## Ses

```mermaid
flowchart LR
  E[logic/events.ts<br/>olaylar] --> C[audio/game-sounds.ts<br/>hangi ses, ne zaman]
  Y[audio/synth.ts] --> S[audio/sound-sets.ts<br/>ses setleri]
  S -- örnekler --> P[Platform.audio<br/>Web Audio]
  C --> P
```

- **Dosya yok:** Her ses açılışta örnek dizisi olarak hesaplanır. Sayfa takılmasın diye sesler tek tek üretilir. Sadece seçili set hesaplanır, set değişince yenisi üretilir.
- **Melodi:** Notalar Do majör pentatonik dizide, hangi sırayla çalınırsa çalınsın uyumlu. Kaçıncı kasa oturduysa o nota çalınır, son kasada bölüm sonu ezgisi başlar.
- **Zamanlama:** Oturma sesi, kasanın hedefe vardığı ana denk gelecek kadar gecikir (`timing.ts`). Buzda her kare kayma için biraz daha gecikir.
- **Tekrar yormasın diye** yürüme ve itme her seferinde biraz farklı hızda çalınır. Duvara basılı tutunca çarpma en fazla 220 ms'de bir tekrarlanır.
- **Müzik** bir Web Worker'da hesaplanır, hazır olunca `setMusic` ile çalmaya başlar. Döngünün sonundan taşan notalar başa eklenir, bu yüzden geçiş duyulmaz. Müzik kapalıysa hiç hesaplanmaz.
- **iOS:** Tarayıcı sesi ancak dokunuştan sonra açar, arama gelince ya da arka planda durdurur. Bu yüzden dokunuş dinleyicileri kalıcıdır. Ses türü `ambient`: sessiz moda uyar, oyuncunun müziğini kesmez.

## Arka plan

`ui/backdrop.ts` bütün ekranların arkasında duran tek bir 2D canvas'tır. Gökyüzü, ışık huzmeleri ve ağaçlar bir kez ayrı bir canvas'a çizilir; her karede sadece hareket eden az sayıda parça eklenir. Saniyede 20 kare çizer. Renkleri `theme.ts` içindeki `backdrop` alanından gelir. Çevresi olan temada bölüm oynanırken görünmez ve durur.

## Girdi

- **Kaydırma:** 24 CSS piksel sonra yön belirlenir, adım atılır, parmak kalkana kadar başka adım atılmaz. Yön, `swipeDirection(dx, dy, eşik)` ile hesaplanır (test edilmiş).
- **İki parmak** tahtayı döndürür: 375 piksel tam bir tur. İkinci parmak değince başlamış kaydırma iptal olur. İlk kalkan parmak dönüşü bitirir, kalan parmak adım attırmaz. Farede, tahtanın yanındaki boşluktan başlayan ya da sağ tuşla yapılan sürükleme aynı işi yapar.
- **Trackpad**'de iki parmakla kaydırma `wheel` olayı olarak gelir ve bittiği bildirilmez. Bütün oyun ekranında dinlenir, yani imleç bir butonun üstündeyken de çalışır. Bu yüzden tahta, oyuncu pusulaya basana, hamle yapana ya da bir kareye tıklayana kadar dönük kalır (`endLook`). Tıklanan kare, dönük tahtada görünen karedir. Parmaklar kalktıktan sonra akmaya devam eden kaydırma yeni bir dönüş başlatmaz. Dönüş sürerken ya da tahta dönükken basmak adım attırmaz ve dönüşü bitirmez, çünkü trackpad duran bir parmağı tık sanabilir ([C17](/crate-shift/issues#c17)). İki parmakla tıklamak sağ tıktır: tahtada menü açılmaz, yoksa sürüklemenin bittiği duyulmaz.
- **Dokunma:** En fazla 12 piksel oynayan ve 500 ms'den kısa süren basış dokunmadır. 12 ile 24 piksel arası yarım kalmış kaydırma sayılır ve yok sayılır.
- **Dokunuşun anlamı** `planTap` ile bulunur (saf ve test edilmiş): boş kare yürüyüş, yandaki kasa tek itme, gerisi "ulaşılamaz".
- **Yürüyüş** zamanlayıcıyla adım adım ilerler. Toplam süre yaklaşık 1100 ms, adım başına en az 120, en fazla 180 ms. Her yeni komut zamanlayıcıyı iptal eder.
- **Klavye:** Ok tuşları ve WASD hareket, Z / U / Backspace geri al, R baştan, H ipucu. WASD tuşun yerine (`code`), diğer harfler üzerinde yazana (`key`) göre okunur ([C18](/crate-shift/issues#c18)).
- **Navigasyon:** Sıra açılış, harita, bölüm. Her adımda `history.pushState` ile bir geçmiş kaydı eklenir, geri tuşu (`popstate`) kaydın `screen` değerindeki ekranı açar. "Devam" haritayı da kaydeder, böylece bölümden çıkınca harita gelir ve usta o adada durur.

## Kayıt {#kayit}

| Alan | Değer |
| --- | --- |
| Anahtar | `crate-shift:progress.v1` |
| Biçim | `{"best": {"cs-03": {"moves": 23, "pushes": 4}}, "last": "cs-04"}`. `last` son açılan bölümdür, eski kayıtlarda yoktur |
| Daha iyi skor | Daha az hamle, eşitlikte daha az itme |
| Kilit kuralı | Çözülenler ve her grubun çözülmemiş ilk üç bölümü açık |
| Bozuk veri | Yok sayılır, geçerli kayıtlar korunur |

> [!TIP]
> **Test için bütün bölümleri açmak:** Haritadaki "Harita" başlığına (dar telefonda yıldız sayısına) 3 saniye içinde 5 kez dokunun. Tekrar 5 dokunuş kilitleri geri getirir. Seçim `settings.v1` içinde `unlockAll` olarak saklanır, skorlara dokunmaz. Mağaza sürümünden önce kaldırılacak.

Kayıt `Platform.storage` üzerinden yapılır. `localStorage` çalışmazsa (örneğin gizli sekme) bellekte tutulur.

## PWA

- `vite-plugin-pwa`, `registerType: 'autoUpdate'`. Yeni sürüm arka planda indirilir.
- İkonlar `public/icon.svg`'den üretilir: 64, 192, 512, maskable 512, Apple 180.
- Manifest: `display: standalone`, `orientation: portrait`, tema rengi varsayılan temanın `ui.bg` rengi. Manifest tek renk taşıyabildiği için açılış ekranı her zaman varsayılan temada.

## Renkler ve stiller

Bütün renkler `src/theme.ts` içinde. Altı tema var: `night`, `warehouse`, `day`, `forest`, `ice`, `mine`. Her temada `colorScheme` (açık / koyu), `board` (tahta ve önizlemeler) ve `ui` (arayüz) renkleri bulunur.

```mermaid
flowchart LR
  T[theme.ts] --> V[vite.config.ts<br/>themeStyles plugin]
  V --> H["index.html<br/>:root[data-theme=...]"]
  T --> X[render/<br/>3D modeller ve ışık]
  T --> N[ui/thumbnail.ts<br/>kart haritaları]
  S[settings.ts<br/>settings.v1] --> A[ui/app.ts<br/>applyTheme]
  A --> H
  A --> X
  A --> N
```

- Build sırasında `themeStyles` plugin'i her tema için bir CSS bloğu yazar: `:root` varsayılan temayı, `:root[data-theme='day']` gibi bloklar diğerlerini tanımlar (`panelStrong` → `--panel-strong`). `style.css` sadece `var(...)` kullanır.
- `settings.theme` bir tema ya da `journey` olur. `themeFor` bundan ve bulunulan adadan ekrandaki temayı bulur, `App.dress` onu uygular.
- Tema değiştirmek `<html>` etiketindeki `data-theme` değerini değiştirmektir. `applyTheme` ayrıca `theme-color` meta etiketini günceller.
- `scene` alanı sadece 3D tahtanın kullandığı değerleri tutar: ışıkların rengi ve gücü, toprak, süsler, ustanın kıyafeti. Ustanın değişmeyen renkleri `WORKER` içindedir.
- Renk ya da stil değişince `BoardView.setLook` dünyayı yeniden kurar, oyunun durumu korunur.
- `render/preview.ts` stil seçicinin resimlerini oyundaki modellerle çizer. Panel açılınca bir kez üretilir ve saklanır.
- `ui/thumbnail.ts` kart haritalarını seçilen renk ve stille üretir (voxel'de keskin köşe ve kare hedef).
- Seçicideki her seçenek kendi temasının CSS değişkenlerini satır içi taşır. Bu sayede panel, her temayı kendi renkleriyle gösterir.
- Seçilen renk teması ve stil `settings.ts` ile platform katmanı üzerinden `settings.v1` anahtarında saklanır. Her alan ayrı denetlenir: bilinmeyen, bozuk ya da eksik değer varsayılana döner. Stil eklenmeden önceki kayıtlar renk seçimini korur. `version` alanı olmayan bir kayıtta `night` seçilmemiş sayılır ve `journey` olur, çünkü eski varsayılan her kayda yazılıyordu.

> [!TIP]
> Yeni bir tema eklemek için `theme.ts`'e bir giriş ve `i18n.ts`'e adını eklemek yeter. `theme.test.ts` her temayı 12 kontrast kontrolünden geçirir ve başka bir dosyada renk kodu bulursa testi kırar.

> [!NOTE]
> Kayıtlı tema platform katmanından okunduğu için sayfa açılırken bir an varsayılan tema görünebilir. Capacitor'daki depolama da asenkron olduğu için bu bilerek kabul edildi.

## Testler

| Dosya | Kapsam |
| --- | --- |
| `logic/level.test.ts` | Ayrıştırma, hatalı bölümler, oyun alanı, görünür duvarlar |
| `logic/game.test.ts` | Yürüme, itme, engeller, bitirme, geri al, baştan, JSON |
| `logic/events.test.ts` | Adım, itme, oturma, çıkma, çarpma, geri al, bitiş olayları |
| `audio/audio.test.ts` | Her sette bütün sesler, kırpılma ve tık sesi yok, melodi sırası, müzik döngüsünün eksiz olması |
| `logic/hint.test.ts` | Sıradaki itme, kaç geri al gerektiği, bir bölümü sadece ipuçlarıyla en az hamlede bitirme |
| `logic/ice.test.ts` | Kayma, durma, hedefin üstünden geçme, geri al, olaylar, buzda çözüm ve ipucu |
| `logic/path.test.ts` | En kısa yol, kasalara dokunmama, yandaki kasayı itme, bağlı hamleler |
| `logic/solver.test.ts` | En az itme, çözümsüz durumlar, ara durumdan çözme, ölü kareler |
| `logic/levels.test.ts` | Her bölüm benzersiz, çözülebilir, zorluk sırasında, en az hamle sayısı doğru, puan çözücüyle aynı itme sayısını buluyor |
| `logic/stars.test.ts` | Yıldız sınırları |
| `tools/difficulty.test.ts` | Zorluk puanı: düz giden kasalar kolay, engel olanlar zor, çözülemeyen ve çok büyük bölümler |
| `tools/level-generator.test.ts` | Üretilen bölüm çözülebilir, aynı seed aynı bölümü verir, buzlu bölüm buz olmadan daha kolaydır |
| `progress.test.ts` | Daha iyi skor, kilitler, "Devam"ın hangi bölümü seçtiği, kaydet / yükle, bozuk veri |
| `ui/input.test.ts` | Kaydırma yönü ve eşik, dokunma ile kaydırmanın ayrılması, iki parmak, fare ve trackpad ile döndürme, bildirilmeyen bırakışlar |
| `ui/thumbnail.test.ts` | Önizleme SVG'si |
| `theme.test.ts` | Her temanın kontrastı, kasanın duvardan ayrılması, renk biçimi, CSS blokları, renklerin tek dosyada kalması |
| `settings.test.ts` | Tema, stil, ses, müzik ve ses seti kaydı, eski kayıtlar, bilinmeyen değer ve bozuk veri |
| `journey.test.ts` | Her bölümün bir adada olması, adaların teması ve kalkanı |
| `render/map/map.test.ts` | Eşit köprüler, birbirine değmeyen adalar, her adaya yol, ustanın hiçbir şeye değmemesi, titreyen yüz kalmaması |
| `render/view.test.ts` | Her bölüm üç ekran oranında kadraja sığıyor, dönerken de taşmıyor, dokunulan nokta görünen kareyi veriyor |
| `render/place/close-up.test.ts` | Her yerde ustanın önünün boş kalması, iki stilde üçgen sınırı |
| `ui/logo.test.ts` | Harflerin çerçevede kalması, logonun adı söylemesi |
| `render/lanterns.test.ts` | Fenerlerin iki stilde aynı yerde durması, ışıkta da hedefin zeminden, duvarın kasadan ayrılması |
| `render/place/land.test.ts` | Tahta dönerken kıpırdayan ışıklar resimdeki yerinde kalıyor |
| `render/carve.test.ts` | Küplerin sayısı, iki yanın eşitliği, kesme ve boyama |
| `render/swing.test.ts` | Öne dönüşün süresi, taşmaması, hamlelerin ne kadar bekleyeceği |
| `render/trail.test.ts` | Adım süresi, kaymada usta ile kasanın payı, birikince hızlanma, sırayla her kareden geçme |
| `render/ice.test.ts` | Buzun her tonunda kasa ve hedef kontrastı, bütün buz karelerinin örtülmesi, her kuruluşta aynı görünmesi |
| `render/ground.*.test.ts` | Her bölümde, her temada ve iki stilde: üçgen sınırı, zeminin yüksekliği, yüksek parçaların hiçbir kareyi örtmemesi. Stil başına ayrı dosya, çünkü dosyalar aynı anda çalışır |
| `render/hall.test.ts` | Sarı çizginin her duvar boyunca sürmesi ve hedeflere değmemesi |
| `render/gait.test.ts` | Kare başına bir adım, hızlı giderken eşit ritim, her yürüyüşün aynı başlaması, ayakların sırayla değişmesi |
| `render/models.test.ts` | İki stil ve bütün temalarda kasa ve usta modelleri, her hareketin geçerli olması, iterken ellerin dört yönde de kasaya değmesi, kasada üst üste gelen yüzey olmaması, hedefin karenin ortasında durup kasanın altında kalması |
