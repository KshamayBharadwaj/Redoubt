<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as allDocs } from '../../docs.data'

interface CategoryItem {
  slug: string
  title: string
  href: string
  description: string
}

const categories: CategoryItem[] = [
  {
    slug: 'web-security',
    title: 'Web Security',
    href: '/web-security/',
    description:
      'OWASP-aligned cheat sheets, vulnerability classes, and secure coding defenses.'
  },
  {
    slug: 'network-security',
    title: 'Network Security',
    href: '/network-security/',
    description:
      'Protocol fundamentals, enumeration methodologies, TLS analysis, and segmentation.'
  },
  {
    slug: 'defensive-security',
    title: 'Defensive Security',
    href: '/defensive-security/',
    description:
      'Hardening baselines, log triage workflows, detection engineering, and response notes.'
  },
  {
    slug: 'malware-analysis',
    title: 'Malware Analysis',
    href: '/malware-analysis/',
    description:
      'Lab isolation practices, static inspection, behavioral triage, and indicator notes.'
  },
  {
    slug: 'osint',
    title: 'OSINT',
    href: '/osint/',
    description:
      'Passive collection methods, public record verification, and privacy boundaries.'
  },
  {
    slug: 'tools',
    title: 'Tools',
    href: '/tools/',
    description:
      'Command references and practical guides for common security utilities.'
  },
  {
    slug: 'ctf-writeups',
    title: 'CTF Write-ups',
    href: '/ctf-writeups/',
    description:
      'Educational walkthroughs for retired labs and challenges with remediation notes.'
  },
  {
    slug: 'cve-breakdowns',
    title: 'CVE Breakdowns',
    href: '/cve-breakdowns/',
    description:
      'Root-cause analyses of vulnerabilities with affected versions, detection, and fixes.'
  }
]

const countsByCategory = computed(() => {
  const counts = new Map<string, number>()
  for (const doc of allDocs) {
    counts.set(doc.category, (counts.get(doc.category) || 0) + 1)
  }
  return counts
})

function formatCount(slug: string): string {
  const count = countsByCategory.value.get(slug) || 0
  if (count === 0) return 'Empty'
  return count === 1 ? '1 article' : `${count} articles`
}
</script>

<template>
  <main class="redoubt-home">
    <header class="redoubt-home-header">
      <p class="redoubt-home-eyebrow">Community Cybersecurity Knowledge Base</p>
      <h1 class="redoubt-home-title">Redoubt</h1>
      <p class="redoubt-home-lead">
        Plain-text, open-source documentation for cybersecurity notes, tutorials, guides, tool
        references, CTF write-ups, and CVE breakdowns maintained through pull requests.
      </p>
      <div class="redoubt-home-actions">
        <a :href="withBase('/getting-started/')" class="redoubt-btn redoubt-btn-primary">
          Browse documentation
        </a>
        <a :href="withBase('/meta/contributing')" class="redoubt-text-link">
          Contribute a guide →
        </a>
      </div>
      <p class="redoubt-scope-note">
        Educational and authorized security testing only — see
        <a :href="withBase('/getting-started/ethics-and-scope')">Ethics &amp; Legal Scope</a>.
        Code: <a :href="withBase('/meta/licensing')">MIT</a> · Content:
        <a :href="withBase('/meta/licensing')">CC-BY-SA-4.0</a>.
      </p>
    </header>

    <section class="redoubt-home-section" aria-labelledby="topics-heading">
      <h2 id="topics-heading" class="redoubt-section-heading">Topics</h2>
      <div class="redoubt-category-grid">
        <a
          v-for="category in categories"
          :key="category.slug"
          :href="withBase(category.href)"
          class="redoubt-category-card"
        >
          <div class="redoubt-category-card-head">
            <h3>{{ category.title }}</h3>
            <span class="redoubt-category-count">{{ formatCount(category.slug) }}</span>
          </div>
          <p class="redoubt-category-desc">{{ category.description }}</p>
        </a>
      </div>
    </section>

    <section class="redoubt-home-section" aria-labelledby="contribute-heading">
      <h2 id="contribute-heading" class="redoubt-section-heading">Contribute</h2>
      <p class="redoubt-contrib-intro">
        Every page is plain Markdown stored in Git. Open a pull request to submit the first guide
        in any section.
      </p>
      <div class="redoubt-contrib-steps">
        <div class="redoubt-contrib-step">
          <span class="redoubt-step-num">01</span>
          <strong>Fork &amp; scaffold</strong>
          <p>Run <code>npm run new-article</code> to create a Markdown stub and register it in the sidebar.</p>
        </div>
        <div class="redoubt-contrib-step">
          <span class="redoubt-step-num">02</span>
          <strong>Write Markdown</strong>
          <p>Document the topic clearly with authorized-use scope, detection signals, and defenses.</p>
        </div>
        <div class="redoubt-contrib-step">
          <span class="redoubt-step-num">03</span>
          <strong>Validate &amp; open a PR</strong>
          <p>Run <code>npm run check</code> to verify links, frontmatter, and build before submitting.</p>
        </div>
      </div>
      <div class="redoubt-contrib-links">
        <a :href="withBase('/meta/contributing')">Contributing Guide</a>
        <a :href="withBase('/templates/article-template')">Article Template</a>
        <a :href="withBase('/tags')">Browse by Tag</a>
        <a :href="withBase('/meta/style-guide')">Style Guide</a>
        <a :href="withBase('/meta/versioning')">Versioning</a>
      </div>
    </section>
  </main>
</template>
