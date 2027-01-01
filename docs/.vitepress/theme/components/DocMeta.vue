<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()

function formatDate(raw: unknown): string {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  const str = String(raw)
  const isoPrefix = str.match(/^(\d{4}-\d{2}-\d{2})/)
  return isoPrefix ? isoPrefix[1] : str
}

const entries = computed(() => {
  const fm = frontmatter.value
  const list: Array<{ label: string; value: string }> = []

  if (fm.type) list.push({ label: 'Type', value: String(fm.type) })
  if (fm.difficulty) list.push({ label: 'Level', value: String(fm.difficulty) })
  if (fm.owasp) list.push({ label: 'OWASP', value: String(fm.owasp) })
  if (fm.cve) list.push({ label: 'CVE', value: String(fm.cve) })
  if (fm.cvss) list.push({ label: 'CVSS', value: String(fm.cvss) })
  if (fm.updated) list.push({ label: 'Updated', value: formatDate(fm.updated) })

  return list
})

const tags = computed<string[]>(() => {
  const raw = frontmatter.value.tags
  return Array.isArray(raw) ? raw.map((t) => String(t).toLowerCase()) : []
})

const hasMeta = computed(() => entries.value.length > 0 || tags.value.length > 0)
</script>

<template>
  <div v-if="hasMeta" class="redoubt-doc-meta" aria-label="Document metadata">
    <span v-for="entry in entries" :key="entry.label" class="redoubt-meta-item">
      <span class="redoubt-meta-label">{{ entry.label }}:</span>
      <span class="redoubt-meta-value">{{ entry.value }}</span>
    </span>
    <span v-if="tags.length" class="redoubt-meta-tags" aria-label="Tags">
      <a
        v-for="tag in tags"
        :key="tag"
        class="redoubt-tag"
        :href="withBase(`/tags?tag=${encodeURIComponent(tag)}`)"
      >
        {{ tag }}
      </a>
    </span>
  </div>
</template>
