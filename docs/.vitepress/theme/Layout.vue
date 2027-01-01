<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import Breadcrumbs from './components/Breadcrumbs.vue'
import DocMeta from './components/DocMeta.vue'
import DocFooterNote from './components/DocFooterNote.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #doc-before>
      <Breadcrumbs />
      <DocMeta />
    </template>
    <template #doc-after>
      <DocFooterNote />
    </template>
  </Layout>
</template>
