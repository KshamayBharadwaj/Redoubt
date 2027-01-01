<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import Breadcrumbs from './components/Breadcrumbs.vue'
import DocMeta from './components/DocMeta.vue'
import DocFooterNote from './components/DocFooterNote.vue'
import NotFound from './components/NotFound.vue'

const { Layout } = DefaultTheme
const route = useRoute()

async function syncActiveSidebarItem() {
  if (typeof document === 'undefined') return
  await nextTick()
  document
    .querySelectorAll('.VPSidebarItem a[aria-current="page"]')
    .forEach((el) => el.removeAttribute('aria-current'))

  const activeLink = document.querySelector<HTMLAnchorElement>(
    '.VPSidebarItem.is-active > .item > a.link'
  )
  if (activeLink) {
    activeLink.setAttribute('aria-current', 'page')
    activeLink.scrollIntoView({ block: 'nearest' })
  }
}

onMounted(syncActiveSidebarItem)
watch(() => route.path, syncActiveSidebarItem)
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
    <template #not-found>
      <NotFound />
    </template>
  </Layout>
</template>
