# Mimari

Repo bir **npm workspaces monorepo**. Her oyun kendi başına build alınabilen ayrı bir uygulama. Ortak kod `packages/core` altında.

## Klasör yapısı

```text
web-games/
├─ packages/core/          ortak kod: seed'li RNG, platform katmanı, Reducer tipi
├─ games/
│  └─ crate-shift/         her oyun ayrı bir Vite uygulaması
│     ├─ src/logic/        saf oyun mantığı (çizim ve tarayıcı yok)
│     ├─ src/render/       tahta çizimi (Crate Shift'te Three.js)
│     ├─ src/ui/           DOM ekranları ve girdi
│     └─ docs/             oyunun dokümanları
├─ portal/                 oyunları listeleyen ana sayfa
├─ docs/                   repo geneli dokümanlar
├─ .vitepress/             doküman sitesi ayarları ve teması
├─ scripts/build-site.mjs  bütün build'leri site/ altında birleştirir
└─ .github/workflows/      CI ve deploy
```

## Katmanlar

Her oyun aynı dört katmana ayrılır. Ok yönü "kullanır" anlamına gelir.

```mermaid
flowchart TB
  UI["UI · DOM<br/>ekranlar, butonlar, girdi"]
  R["Render · Three.js<br/>sadece çizer ve animasyon yapar"]
  L["Logic · saf TypeScript<br/>(state, action) → state"]
  C["Core · ortak paket<br/>RNG, platform: kayıt, titreşim, ses"]
  UI --> L
  UI --> R
  R --> L
  UI --> C
  L --> C
```

| Katman | Ne yapar | Neye bağımlı olamaz |
| --- | --- | --- |
| Logic | Kurallar, state, çözücü, bölümler | Phaser, Three.js, DOM, `window`, `localStorage` (ESLint ile zorunlu) |
| Render | State'i ekrana çizer | Oyun kuralı içeremez |
| UI | Ekranlar, sayaçlar, girdi → action | Kuralları kendisi uygulamaz, `reduce` çağırır |
| Core | Platforma göre değişen her şey | Oyuna özel kod |

> [!IMPORTANT]
> Logic katmanının saf olması iki kapıyı açık tutuyor: aynı kod ileride **çok oyunculu bir sunucuda** çalışabilir, ve platform katmanı değiştirilerek **Capacitor** ile mağaza uygulaması yapılabilir.

## Yayın akışı

```mermaid
flowchart LR
  B[Branch] --> PR[Pull request]
  PR --> CI{CI<br/>lint · test · build}
  CI -- geçti --> M[main'e merge]
  CI -- kaldı --> B
  M --> D[Deploy workflow]
  D --> S[site/ klasörü]
  S --> P[(GitHub Pages)]
```

`npm run build` sırasıyla şunları yapar:

1. Her oyunun Vite build'ini alır (`games/*/dist`).
2. Doküman sitesini build eder (`.vitepress/dist`).
3. `scripts/build-site.mjs` hepsini `site/` altında birleştirir.

## Yayındaki adresler

| Adres | İçerik |
| --- | --- |
| `https://halid-ali.github.io/web-games/` | Portal: oyun listesi |
| `https://halid-ali.github.io/web-games/crate-shift/` | Crate Shift |
| `https://halid-ali.github.io/web-games/docs/` | Bu doküman sitesi |

## Teknoloji

| Alan | Seçim | Neden |
| --- | --- | --- |
| Dil | TypeScript | Tip güvenliği, oyun mantığında hata yakalama |
| Build | Vite | Hızlı, PWA eklentisi var, göreli yol desteği |
| 3D çizim | Three.js | Crate Shift'in tahtası. Küçük paket, dosyasız modeller |
| 2D çizim | Oyuna göre | Phaser 4, Crate Shift 3D'ye geçene kadar kullanıldı |
| Test | Vitest | Vite ile aynı ayarlar |
| PWA | vite-plugin-pwa + Workbox | Offline ve ana ekrana ekleme |
| Doküman | VitePress | Dokümanları yerinden okur, arama ve tema hazır |
| Yayın | GitHub Pages | Ücretsiz, Actions ile otomatik |
