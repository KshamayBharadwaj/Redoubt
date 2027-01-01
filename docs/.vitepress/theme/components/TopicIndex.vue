<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as allDocs } from '../../docs.data'

const props = defineProps<{
  category: string
}>()

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'] as const
const activeLevel = ref<(typeof levels)[number]>('All')

const categoryDocs = computed(() =>
  allDocs.filter((doc) => doc.category === props.category)
)

const filteredDocs = computed(() => {
  if (activeLevel.value === 'All') return categoryDocs.value
  return categoryDocs.value.filter((doc) => doc.difficulty === activeLevel.value)
})
</script>

<template>
  <section class="redoubt-topic-index" aria-label="Articles in this section">
    <template v-if="categoryDocs.length === 0">
      <p class="redoubt-empty-box">
        No articles published in this section yet. Copy the
        <a :href="withBase('/templates/article-template')">Article Template</a>
        into <code>docs/{{ category }}/</code> and follow the
        <a :href="withBase('/meta/contributing')">Contributing Guide</a>.
      </p>
    </template>

    <template v-else>
      <div class="redoubt-filter-bar" role="group" aria-label="Filter by difficulty">
        <span class="redoubt-filter-label">Level:</span>
        <button
          v-for="level in levels"
          :key="level"
          type="button"
          class="redoubt-filter-btn"
          :class="{ 'is-active': activeLevel === level }"
          :aria-pressed="activeLevel === level"
          @click="activeLevel = level"
        >
          {{ level }}
        </button>
      </div>

      <table v-if="filteredDocs.length > 0" class="redoubt-topic-table">
        <thead>
          <tr>
            <th>Article</th>
            <th>Type</th>
            <th>Level</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="doc in filteredDocs" :key="doc.url">
            <td>
              <a :href="withBase(doc.url)">{{ doc.title }}</a>
              <p v-if="doc.description" class="redoubt-topic-desc">{{ doc.description }}</p>
            </td>
            <td>{{ doc.type }}</td>
            <td>{{ doc.difficulty }}</td>
            <td class="redoubt-mono-cell">{{ doc.updated || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <p v-else class="redoubt-empty-box">
        No {{ activeLevel.toLowerCase() }} articles in this section yet.
      </p>
    </template>
  </section>
</template>
