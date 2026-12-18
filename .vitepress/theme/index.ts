import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import LinkCards from './components/LinkCards.vue';
import Mermaid from './components/Mermaid.vue';
import StatGrid from './components/StatGrid.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Mermaid', Mermaid);
    app.component('StatGrid', StatGrid);
    app.component('LinkCards', LinkCards);
  },
} satisfies Theme;
