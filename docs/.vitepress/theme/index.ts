import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ThemeToggle from './components/ThemeToggle.vue'
import ReadingSettings from './components/ReadingSettings.vue'
import DocContributeBar from './components/DocContributeBar.vue'
import ContributeWorkbench from './components/ContributeWorkbench.vue'
import GiscusComment from './components/GiscusComment.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => [
        h(ThemeToggle),
        h(ReadingSettings),
      ],
      'nav-screen-content-after': () => h(ReadingSettings, { inline: true }),
      'doc-footer-before': () => h(DocContributeBar),
      'doc-after': () => h(GiscusComment),
    })
  },
  enhanceApp({ app }) {
    app.component('ContributeWorkbench', ContributeWorkbench)
  },
} satisfies Theme
