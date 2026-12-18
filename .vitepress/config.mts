import { defineConfig } from 'vitepress';
import { label } from './icons';

const REPO = 'https://github.com/halid-ali/web-games';
const LOGO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23378ADD' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12z'/%3E%3Cpath d='M19 16h-12a2 2 0 0 0 -2 2'/%3E%3Cpath d='M9 8h6'/%3E%3C/svg%3E";

/**
 * The docs live next to what they describe: docs/ for the whole repo and
 * games/<game>/docs/ for each game. Rewrites turn those paths into clean URLs.
 */
export default defineConfig({
  lang: 'tr-TR',
  title: 'web-games docs',
  description: 'web-games ve oyunlarının süreç ve teknik dokümantasyonu',
  base: '/web-games/docs/',
  cleanUrls: true,
  lastUpdated: true,
  // Mermaid is large but only loads on pages that have a diagram.
  vite: { build: { chunkSizeWarningLimit: 3000 } },
  srcExclude: [
    '**/node_modules/**',
    'README.md',
    'CLAUDE.md',
    'games/*/README.md',
    'packages/**',
    'portal/**',
    'site/**',
    '**/dist/**',
    '.github/**',
  ],
  rewrites: {
    'docs/:page': ':page',
    'docs/decisions/:page': 'decisions/:page',
    'games/:game/docs/:page': ':game/:page',
  },
  head: [
    [
      'link',
      {
        rel: 'icon',
        href: LOGO,
      },
    ],
  ],
  markdown: {
    container: {
      infoLabel: 'Bilgi',
      noteLabel: 'Not',
      tipLabel: 'İpucu',
      importantLabel: 'Önemli',
      warningLabel: 'Dikkat',
      dangerLabel: 'Tehlike',
      cautionLabel: 'Tehlike',
      detailsLabel: 'Ayrıntılar',
    },
    config(md) {
      // VitePress 1.6 ignores the container labels for GitHub alerts, so translate their titles here.
      const alertTitles: Record<string, string> = {
        TIP: 'İpucu',
        NOTE: 'Not',
        INFO: 'Bilgi',
        IMPORTANT: 'Önemli',
        WARNING: 'Dikkat',
        CAUTION: 'Tehlike',
        DANGER: 'Tehlike',
      };
      md.core.ruler.after('github-alerts', 'github-alerts-tr', (state) => {
        for (const token of state.tokens) {
          if (token.type === 'github_alert_open' && alertTitles[token.meta?.title]) {
            token.meta.title = alertTitles[token.meta.title];
          }
        }
      });

      // ```mermaid blocks become a client-side diagram that follows the light/dark theme.
      const fence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]!;
        if (token.info.trim() === 'mermaid') {
          return `<Mermaid code="${encodeURIComponent(token.content)}" />`;
        }
        return fence(tokens, idx, options, env, self);
      };
    },
  },
  themeConfig: {
    logo: { src: LOGO, alt: '' },
    nav: [
      {
        text: 'Genel',
        link: '/',
        activeMatch: '^/($|roadmap|changelog|issues|architecture|setup|conventions|decisions)',
      },
      { text: 'Crate Shift', link: '/crate-shift/', activeMatch: '^/crate-shift/' },
      { text: 'Oyunlar', link: 'https://halid-ali.github.io/web-games/' },
    ],
    sidebar: {
      '/crate-shift/': [
        {
          text: 'Crate Shift',
          items: [
            { text: label('home', 'Genel bakış'), link: '/crate-shift/' },
            { text: label('map-2', 'Yol haritası'), link: '/crate-shift/roadmap' },
            { text: label('history', 'Değişiklikler'), link: '/crate-shift/changelog' },
            { text: label('bug', 'Sorunlar'), link: '/crate-shift/issues' },
          ],
        },
        {
          text: 'Teknik',
          items: [
            { text: label('palette', 'Tasarım'), link: '/crate-shift/design' },
            { text: label('cpu', 'Teknik yapı'), link: '/crate-shift/technical' },
            { text: label('grid-dots', 'Bölümler'), link: '/crate-shift/levels' },
            { text: label('scale', 'Kararlar'), link: '/crate-shift/decisions' },
          ],
        },
      ],
      '/': [
        {
          text: 'Repo geneli',
          items: [
            { text: label('home', 'Genel bakış'), link: '/' },
            { text: label('map-2', 'Yol haritası'), link: '/roadmap' },
            { text: label('history', 'Değişiklikler'), link: '/changelog' },
            { text: label('bug', 'Sorunlar'), link: '/issues' },
          ],
        },
        {
          text: 'Teknik',
          items: [
            { text: label('sitemap', 'Mimari'), link: '/architecture' },
            { text: label('scale', 'Kararlar'), link: '/decisions/' },
            { text: label('tool', 'Kurulum'), link: '/setup' },
            { text: label('checklist', 'Doküman kuralları'), link: '/conventions' },
          ],
        },
        {
          text: 'Oyunlar',
          items: [{ text: label('box', 'Crate Shift'), link: '/crate-shift/' }],
        },
      ],
    },
    outline: { level: [2, 3], label: 'Bu sayfada' },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Ara', buttonAriaLabel: 'Ara' },
          modal: {
            noResultsText: 'Sonuç yok:',
            resetButtonTitle: 'Temizle',
            footer: { selectText: 'seç', navigateText: 'gez', closeText: 'kapat' },
          },
        },
      },
    },
    socialLinks: [{ icon: 'github', link: REPO }],
    editLink: { pattern: `${REPO}/edit/main/:path`, text: "Bu sayfayı GitHub'da düzenle" },
    // forceLocale: show dates in Turkish whatever the visitor's browser language is.
    lastUpdated: {
      text: 'Son güncelleme',
      formatOptions: { dateStyle: 'medium', forceLocale: true },
    },
    docFooter: { prev: 'Önceki', next: 'Sonraki' },
    darkModeSwitchLabel: 'Görünüm',
    lightModeSwitchTitle: 'Açık temaya geç',
    darkModeSwitchTitle: 'Koyu temaya geç',
    sidebarMenuLabel: 'Menü',
    returnToTopLabel: 'Başa dön',
    langMenuLabel: 'Dil',
    notFound: {
      title: 'Sayfa bulunamadı',
      quote: 'Aradığın sayfa taşınmış ya da hiç yokmuş.',
      linkText: 'Ana sayfa',
    },
  },
});
