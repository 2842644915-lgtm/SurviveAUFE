import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import {
  NolebaseEnhancedReadabilitiesMenu,
  NolebaseEnhancedReadabilitiesPlugin,
  NolebaseEnhancedReadabilitiesScreenMenu,
} from '@nolebase/vitepress-plugin-enhanced-readabilities/client'
import { defaultZhCNLocale } from '@nolebase/vitepress-plugin-enhanced-readabilities/locales'
import '@nolebase/vitepress-plugin-enhanced-readabilities/client/style.css'
import ThemeToggle from './components/ThemeToggle.vue'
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
        h(NolebaseEnhancedReadabilitiesMenu),
      ],
      'nav-screen-content-after': () => h(NolebaseEnhancedReadabilitiesScreenMenu),
      'doc-footer-before': () => h(DocContributeBar),
      'doc-after': () => h(GiscusComment),
    })
  },
  enhanceApp({ app }) {
    app.use(NolebaseEnhancedReadabilitiesPlugin, {
      locales: {
        'zh-CN': defaultZhCNLocale,
      },
    })
    app.component('ContributeWorkbench', ContributeWorkbench)
  },
} satisfies Theme
