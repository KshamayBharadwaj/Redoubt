<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'

interface SidebarItem {
  text: string
  link?: string
  items?: SidebarItem[]
}

interface Crumb {
  text: string
  link?: string
}

const route = useRoute()
const { frontmatter, page, theme, site } = useData()

function normalizePath(path: string): string {
  const base = site.value.base || '/'
  let p = path
  if (base !== '/' && p.startsWith(base)) {
    p = '/' + p.slice(base.length)
  }
  p = p.replace(/\.html$/, '')
  p = p.replace(/\/index$/, '/')
  if (!p.startsWith('/')) {
    p = '/' + p
  }
  if (p.length > 1 && p.endsWith('/')) {
    return p
  }
  return p
}

const crumbs = computed<Crumb[]>(() => {
  const current = normalizePath(route.path)
  if (current === '/' || frontmatter.value.layout === 'home') {
    return []
  }

  const result: Crumb[] = [{ text: 'Home', link: '/' }]
  const sidebar = theme.value.sidebar as SidebarItem[] | undefined

  if (Array.isArray(sidebar)) {
    for (const group of sidebar) {
      const items = group.items || []
      const match = items.find((item) => item.link && normalizePath(item.link) === current)
      if (match) {
        const overviewItem = items.find(
          (item) => item.link && normalizePath(item.link).endsWith('/')
        )
        const isOverview = overviewItem && normalizePath(overviewItem.link!) === current

        if (isOverview) {
          result.push({ text: group.text })
        } else {
          result.push({
            text: group.text,
            link: overviewItem?.link
          })
          result.push({
            text: (frontmatter.value.title as string) || match.text || page.value.title
          })
        }
        return result
      }
    }
  }

  const fallbackTitle = (frontmatter.value.title as string) || page.value.title
  if (fallbackTitle) {
    result.push({ text: fallbackTitle })
  }
  return result
})
</script>

<template>
  <nav v-if="crumbs.length > 1" class="redoubt-breadcrumbs" aria-label="Breadcrumb">
    <ol>
      <li v-for="(crumb, index) in crumbs" :key="`${crumb.text}-${index}`">
        <a v-if="crumb.link && index < crumbs.length - 1" :href="withBase(crumb.link)">
          {{ crumb.text }}
        </a>
        <span
          v-else
          :class="{ 'redoubt-crumb-current': index === crumbs.length - 1 }"
          :aria-current="index === crumbs.length - 1 ? 'page' : undefined"
        >
          {{ crumb.text }}
        </span>
        <span v-if="index < crumbs.length - 1" class="redoubt-crumb-sep" aria-hidden="true">/</span>
      </li>
    </ol>
  </nav>
</template>
