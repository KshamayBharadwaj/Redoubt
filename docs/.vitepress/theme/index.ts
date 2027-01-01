import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import Layout from './Layout.vue'
import HomeDirectory from './components/HomeDirectory.vue'
import TopicIndex from './components/TopicIndex.vue'
import TagsIndex from './components/TagsIndex.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomeDirectory', HomeDirectory)
    app.component('TopicIndex', TopicIndex)
    app.component('TagsIndex', TagsIndex)
  }
} satisfies Theme
