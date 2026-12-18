# Kurulum

## Gereksinimler

- Node.js 22 veya üstü. CI, `.nvmrc` dosyasındaki sürümü kullanır. npm, Node ile birlikte gelir.

## Kurulum

```bash
npm install
```

Her şey repo içine kurulur (`node_modules/`), sisteme bir şey yüklenmez.

## Günlük komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm run check` | Lint, format kontrolü, typecheck ve testler (CI ile aynı) |
| `npm test` | Testleri bir kez çalıştırır |
| `npm run test:watch` | Her değişiklikte testleri çalıştırır |
| `npm run format` | Bütün dosyaları Prettier ile biçimlendirir |
| `npm run dev:crate-shift` | Crate Shift'i anlık yenilemeyle açar |
| `npm run docs:dev` | Doküman sitesini anlık yenilemeyle açar |
| `npm run build` | Oyunları ve doküman sitesini build eder, `site/` altında birleştirir |

## Telefonda denemek

```bash
npm run dev:crate-shift -- --host
```

Çıktıdaki ağ adresini aynı Wi-Fi'daki telefonda açın. Ana ekrana ekleme ve offline çalışma HTTPS istediği için bunları yayındaki sitede test edin.

> [!WARNING]
> Claude uygulamasının içindeki tarayıcı paneli service worker'a izin vermiyor. Offline ve kurulum testlerini gerçek bir tarayıcıda ya da telefonda yapın. Ayrıntı: [Sorunlar R2](/issues#r2).

## Yayın (GitHub Pages)

`.github/workflows/deploy.yml`, `main`'e her merge'de `site/` klasörünü build edip yayınlar.

- **Bir kerelik ayar:** GitHub'da repo → Settings → Pages → Source: **GitHub Actions**. Bu ayar 18 Aralık 2026'da yapıldı.
- **Kaldırmak için:** Pages kaynağını "None" yapın ve `deploy.yml` dosyasını silin.

## Kaldırma

Repo klasörünü silmek yeterli. Repo dışında hiçbir şey kurulmuyor.
