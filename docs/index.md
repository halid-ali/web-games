---
layout: home
hero:
  name: web-games
  text: Süreç ve teknik dokümantasyon
  tagline: Tarayıcıda ve telefonda oynanan küçük oyunlar. Neler yapıldı, hangi sorunlar çıktı, nasıl çözüldü, sırada ne var.
  actions:
    - theme: brand
      text: Crate Shift
      link: /crate-shift/
    - theme: alt
      text: Yol haritası
      link: /roadmap
    - theme: alt
      text: Oyunları aç
      link: https://halid-ali.github.io/web-games/
---

<StatGrid :items="[
  { label: 'Oyun', value: 1, icon: 'gamepad', tone: 'brand' },
  { label: 'Birleşen PR', value: 6, icon: 'git-pull-request', tone: 'tip' },
  { label: 'Test', value: 628, icon: 'flask', tone: 'tip' },
  { label: 'Bölüm', value: 10, icon: 'grid-dots', tone: 'brand' },
]" />

## Oyunlar

| Oyun | Tür | Durum | Oyna |
| --- | --- | --- | --- |
| [Crate Shift](/crate-shift/) | Kutu itme bulmacası | <Badge type="tip">Oynanabilir</Badge> | [Aç](https://halid-ali.github.io/web-games/crate-shift/) |

## Dokümanlar

<LinkCards :items="[
  { title: 'Yol haritası', text: 'Sıradaki işler, öncelikler ve açık kararlar.', link: '/roadmap', icon: 'map' },
  { title: 'Değişiklikler', text: 'Her PR ile neler değişti, tarih sırasıyla.', link: '/changelog', icon: 'history' },
  { title: 'Sorunlar', text: 'Çıkan sorunlar, kök nedenleri, çözümleri ve dersler.', link: '/issues', icon: 'bug' },
  { title: 'Mimari', text: 'Monorepo, katmanlar ve yayın akışı.', link: '/architecture', icon: 'sitemap' },
  { title: 'Kararlar', text: 'Neyi neden seçtik: kısa karar kayıtları.', link: '/decisions/', icon: 'scale' },
  { title: 'Kurulum', text: 'Geliştirme, test, build ve yayın komutları.', link: '/setup', icon: 'tool' },
]" />

> [!TIP]
> Her oyunun kendi dokümanları vardır: genel bakış, yol haritası, değişiklikler, sorunlar, tasarım, teknik yapı ve kararlar. Üstteki menüden oyunu seçin.
