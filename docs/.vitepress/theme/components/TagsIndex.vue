<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as allDocs } from '../../docs.data'

const selectedTag = ref<string>('')

const tagCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const doc of allDocs) {
    for (const tag of doc.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1)
    }
  }
  return Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1]
    return a[0].localeCompare(b[0])
  })
})

const filteredDocs = computed(() => {
  if (!selectedTag.value) return allDocs
  return allDocs.filter((doc) => doc.tags.includes(selectedTag.value))
})

function selectTag(tag: string) {
  selectedTag.value = selectedTag.value === tag ? '' : tag
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href)
    if (selectedTag.value) {
      url.searchParams.set('tag', selectedTag.value)
    } else {
      url.searchParams.delete('tag')
    }
    window.history.replaceState({}, '', url.toString())
  }
}

onMounted(() => {
  const param = new URLSearchParams(window.location.search).get('tag')
  if (param) {
    selectedTag.value = param.toLowerCase()
  }
})
</script>

<template>
  <section class="redoubt-tags-index" aria-label="Browse articles by tag">
    <template v-if="allDocs.length === 0">
      <p class="redoubt-empty-box">
        No tagged articles published yet. Tags are indexed automatically from each page's YAML
        frontmatter once articles are added under <code>docs/</code>.
      </p>
    </template>

    <template v-else>
      <div class="redoubt-tag-cloud" role="group" aria-label="Available tags">
        <button
          type="button"
          class="redoubt-filter-btn"
          :class="{ 'is-active': selectedTag === '' }"
          :aria-pressed="selectedTag === ''"
          @click="selectTag('')"
        >
          All ({{ allDocs.length }})
        </button>
        <button
          v-for="[tag, count] in tagCounts"
          :key="tag"
          type="button"
          class="redoubt-filter-btn redoubt-tag-btn"
          :class="{ 'is-active': selectedTag === tag }"
          :aria-pressed="selectedTag === tag"
          @click="selectTag(tag)"
        >
          {{ tag }} ({{ count }})
        </button>
      </div>

      <table v-if="filteredDocs.length > 0" class="redoubt-topic-table">
        <thead>
          <tr>
            <th>Article</th>
            <th>Category</th>
            <th>Type</th>
            <th>Level</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="doc in filteredDocs" :key="doc.url">
            <td>
              <a :href="withBase(doc.url)">{{ doc.title }}</a>
            </td>
            <td class="redoubt-mono-cell">{{ doc.category }}</td>
            <td>{{ doc.type }}</td>
            <td>{{ doc.difficulty }}</td>
            <td class="redoubt-mono-cell">{{ doc.updated || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <p v-else class="redoubt-empty-box">
        No articles matched tag <code>{{ selectedTag }}</code>.
      </p>
    </template>
  </section>
</template>
