# Teknik yapı

## Dosyalar

```text
games/crate-shift/
├─ index.html, vite.config.ts      Vite ve PWA ayarları (base: './')
├─ pwa-assets.config.ts            ikonlar public/icon.svg'den üretilir
└─ src/
   ├─ main.ts                      dil seçimi, platform, App başlatma
   ├─ i18n.ts                      Türkçe ve İngilizce metinler
   ├─ progress.ts                  en iyi skorlar, kilitler, kayıt
   ├─ settings.ts                  oyuncu ayarları (seçilen tema)
   ├─ theme.ts                     dört tema, kontrast hesabı
   ├─ logic/                       SAF: çizim ve tarayıcı yok
   │  ├─ level.ts                  bölüm formatı, oyun alanı, görünür duvarlar
   │  ├─ game.ts                   state, action, reduce
   │  ├─ solver.ts                 BFS çözücü, ölü kareler
   │  └─ levels.ts                 10 bölüm
   ├─ render/
   │  ├─ board-view.ts             Phaser sahnesi, animasyon
   │  └─ textures.ts               karoları çalışma anında çizer
   └─ ui/
      ├─ app.ts                    ekranlar, durum, navigasyon
      ├─ input.ts                  klavye ve kaydırma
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
  A->>B: sync(state)
  B-->>K: animasyon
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
  | { type: 'move'; dir: 'up' | 'down' | 'left' | 'right' }
  | { type: 'undo' }
  | { type: 'restart' };
```

- `reduce` hiçbir şeyi yerinde değiştirmez. Hamle yapılamıyorsa aynı state nesnesini döndürür, arayüz bunu "değişiklik yok" diye anlar.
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

Ayrıştırıcı şunları reddeder: oyuncu yok ya da birden fazla, kasa yok, kasa ve hedef sayısı farklı, bilinmeyen karakter, oyuncunun haritanın kenarından çıkabildiği açık bölüm.

## Çözücü

`solve(level)` en az **itme** sayısıyla çözümü bulur ve bütün adımları (yürümeler dahil) döndürür.

1. **Arama birimi itmedir:** Her düğüm bir kasa düzeni ve oyuncunun ulaşabildiği bölge. Yürüme adımları düğüm sayılmaz.
2. **Bölge normalleştirme:** Oyuncunun tam yeri değil, ulaşabildiği bölgenin en küçük hücresi anahtara yazılır. Aynı bölgedeki konumlar tek düğüm sayılır.
3. **Ölü kareler:** Hedeflerden geriye doğru "çekme" ile ulaşılabilen kareler hesaplanır. Kasa bunların dışına itilirse bir daha hedefe ulaşamaz, o dal hiç açılmaz.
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

Bugünkü 10 bölümün en büyüğü 0,4 saniyenin altında çözülüyor.

## Çizim

- **Phaser sadece tahtayı çizer.** Yazılar, butonlar ve menüler DOM'da: keskin yazı, erişilebilirlik ve kolay yerleşim.
- **Cihaz çözünürlüğü:** Canvas `CSS boyutu × devicePixelRatio` ile kurulur, `zoom = 1 / dpr` ile CSS boyutuna küçültülür.
- **Kare boyutu** alana sığan en büyük değer, en fazla 72 CSS piksel, 10'un katına yuvarlanır (piksel adam için).
- **Karolar çalışma anında çizilir** (`Graphics.generateTexture`). Dış görsel dosyası yok. Ekran boyutu değişince yeniden çizilir.
- **Animasyon:** Kasalar sıralı tutulduğu için hangi kasanın hareket ettiği önceki ve yeni listeler karşılaştırılarak bulunur. Tek kasa değiştiyse kayarak, birden fazlaysa (baştan başlama) anında yer değiştirir. Hamle süresi 90 ms.

## Girdi

- **Kaydırma:** 24 CSS piksel sonra yön belirlenir, adım atılır, parmak kalkana kadar başka adım atılmaz. Yön, `swipeDirection(dx, dy, eşik)` ile hesaplanır (test edilmiş).
- **Klavye:** Ok tuşları ve WASD hareket, Z / U / Backspace geri al, R baştan.
- **Navigasyon:** Bölüm açılınca `history.pushState` ile bir geçmiş kaydı eklenir. Geri tuşu (`popstate`) bölüm listesini açar.

## Kayıt

| Alan | Değer |
| --- | --- |
| Anahtar | `crate-shift:progress.v1` |
| Biçim | `{"best": {"cs-03": {"moves": 23, "pushes": 4}}}` |
| Daha iyi skor | Daha az hamle, eşitlikte daha az itme |
| Kilit kuralı | İlk bölüm açık. Diğerleri, önceki bölüm çözülünce açılır |
| Bozuk veri | Yok sayılır, geçerli kayıtlar korunur |

Kayıt `Platform.storage` üzerinden yapılır. `localStorage` çalışmazsa (örneğin gizli sekme) bellekte tutulur.

## PWA

- `vite-plugin-pwa`, `registerType: 'autoUpdate'`. Yeni sürüm arka planda indirilir.
- İkonlar `public/icon.svg`'den üretilir: 64, 192, 512, maskable 512, Apple 180.
- Phaser paketi büyük olduğu için önbellek sınırı 5 MB.
- Manifest: `display: standalone`, `orientation: portrait`, tema rengi varsayılan temanın `ui.bg` rengi. Manifest tek renk taşıyabildiği için açılış ekranı her zaman varsayılan temada.

## Renkler

Bütün renkler `src/theme.ts` içinde. Dört tema var: `night` (varsayılan), `warehouse`, `day`, `forest`. Her temada `colorScheme` (açık / koyu), `board` (tahta ve önizlemeler) ve `ui` (arayüz) renkleri bulunur.

```mermaid
flowchart LR
  T[theme.ts] --> V[vite.config.ts<br/>themeStyles plugin]
  V --> H["index.html<br/>:root[data-theme=...]"]
  T --> X[render/textures.ts<br/>Phaser karoları]
  T --> N[ui/thumbnail.ts<br/>kart haritaları]
  S[settings.ts<br/>settings.v1] --> A[ui/app.ts<br/>applyTheme]
  A --> H
  A --> X
  A --> N
```

- Build sırasında `themeStyles` plugin'i her tema için bir CSS bloğu yazar: `:root` varsayılan temayı, `:root[data-theme='day']` gibi bloklar diğerlerini tanımlar (`panelStrong` → `--panel-strong`). `style.css` sadece `var(...)` kullanır.
- Tema değiştirmek `<html>` etiketindeki `data-theme` değerini değiştirmektir. `applyTheme` ayrıca `theme-color` meta etiketini günceller.
- `render/textures.ts` hex değerleri Phaser'ın istediği sayıya çevirir (`toPhaserColor`). Tema değişince `BoardView.setColors` karoları yeniden çizer, oyuncunun konumu korunur.
- `ui/thumbnail.ts` kart haritalarını seçilen temanın renkleriyle üretir.
- Seçicideki her seçenek kendi temasının CSS değişkenlerini satır içi taşır. Bu sayede panel, her temayı kendi renkleriyle gösterir.
- Seçilen tema `settings.ts` ile platform katmanı üzerinden `settings.v1` anahtarında saklanır. Bilinmeyen ya da bozuk değer varsayılana döner.

> [!TIP]
> Yeni bir tema eklemek için `theme.ts`'e bir giriş ve `i18n.ts`'e adını eklemek yeter. `theme.test.ts` her temayı 12 kontrast kontrolünden geçirir ve başka bir dosyada renk kodu bulursa testi kırar.

> [!NOTE]
> Kayıtlı tema platform katmanından okunduğu için sayfa açılırken bir an varsayılan tema görünebilir. Capacitor'daki depolama da asenkron olduğu için bu bilerek kabul edildi.

## Testler

| Dosya | Kapsam |
| --- | --- |
| `logic/level.test.ts` | Ayrıştırma, hatalı bölümler, oyun alanı, görünür duvarlar |
| `logic/game.test.ts` | Yürüme, itme, engeller, bitirme, geri al, baştan, JSON |
| `logic/solver.test.ts` | En az itme, çözümsüz durumlar, ara durumdan çözme, ölü kareler |
| `logic/levels.test.ts` | Her bölüm benzersiz, çözülebilir, zorluk sırasında |
| `progress.test.ts` | Daha iyi skor, kilitler, kaydet / yükle, bozuk veri |
| `ui/input.test.ts` | Kaydırma yönü ve eşik |
| `ui/thumbnail.test.ts` | Önizleme SVG'si |
| `theme.test.ts` | Her temanın kontrastı, renk biçimi, CSS blokları, renklerin tek dosyada kalması |
| `settings.test.ts` | Tema kaydı, bilinmeyen tema ve bozuk veri |
