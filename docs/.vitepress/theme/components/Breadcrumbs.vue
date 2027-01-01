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
  return p
}

function findTrail(
  items: SidebarItem[],
  target: string,
  ancestors: SidebarItem[] = []
): SidebarItem[] | null {
  for (const item of items) {
    if (item.link && normalizePath(item.link) === target) {
      return [...ancestors, item]
    }
    if (item.items && item.items.length > 0) {
      const found = findTrail(item.items, target, [...ancestors, item])
      if (found) return found
    }
  }
  return null
}

const crumbs = computed<Crumb[]>(() => {
  const current = normalizePath(route.path)
  if (current === '/' || frontmatter.value.layout === 'home') {
    return []
  }

  const result: Crumb[] = [{ text: 'Home', link: '/' }]
  const sidebar = theme.value.sidebar as SidebarItem[] | undefined

  if (Array.isArray(sidebar)) {
    const trail = findTrail(sidebar, current)
    if (trail && trail.length > 0) {
      const lastIndex = trail.length - 1
      for (let i = 0; i < trail.length; i++) {
        const node = trail[i]
        const isLast = i === lastIndex

        // Skip generic non-link wrapper groups such as "Topics"
        if (!isLast && !node.link && node.text === 'Topics') {
          continue
        }

        if (isLast) {
          result.push({
            text: (frontmatter.value.title as string) || node.text || page.value.title
          })
        } else if (node.link) {
          result.push({ text: node.text, link: node.link })
        } else {
          const overviewChild = node.items?.find(
            (child) => child.link && normalizePath(child.link).endsWith('/')
          )
          // Avoid repeating parent label when landing directly on its overview page
          const nextNode = trail[i + 1]
          if (
            nextNode &&
            overviewChild &&
            nextNode.link &&
            normalizePath(nextNode.link) === normalizePath(overviewChild.link!)
          ) {
            continue
          }
          result.push({ text: node.text, link: overviewChild?.link })
        }
      }
      return result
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
