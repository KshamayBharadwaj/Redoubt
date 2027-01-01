<script setup lang="ts">
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()
</script>

<template>
  <aside
    v-if="frontmatter.layout !== 'home' && frontmatter.layout !== 'page'"
    class="redoubt-footer-note"
    aria-label="Contribution and licensing notice"
  >
    Notice an inaccuracy, broken command, or missing defensive control?
    <a :href="withBase('/meta/contributing')">Contribute a pull request</a>.
    Documentation text is licensed under
    <a :href="withBase('/meta/licensing')">CC-BY-SA-4.0</a>; site code and templates under MIT.
  </aside>
</template>
