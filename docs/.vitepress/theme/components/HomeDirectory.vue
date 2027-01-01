<script setup lang="ts">
import { withBase } from 'vitepress'

interface CategoryCard {
  title: string
  href: string
  description: string
}

const categories: CategoryCard[] = [
  {
    title: 'Web Security',
    href: '/web-security/',
    description:
      'OWASP-aligned cheat sheets, vulnerability classes, and secure coding defenses.'
  },
  {
    title: 'Network Security',
    href: '/network-security/',
    description:
      'Protocol fundamentals, enumeration methodologies, TLS analysis, and segmentation.'
  },
  {
    title: 'Defensive Security',
    href: '/defensive-security/',
    description:
      'Hardening baselines, log triage workflows, detection engineering, and response notes.'
  },
  {
    title: 'Malware Analysis',
    href: '/malware-analysis/',
    description:
      'Lab isolation practices, static inspection, behavioral triage, and indicator notes.'
  },
  {
    title: 'OSINT',
    href: '/osint/',
    description:
      'Passive collection methods, public record verification, and privacy boundaries.'
  },
  {
    title: 'Tools',
    href: '/tools/',
    description:
      'Command references and practical guides for common security utilities.'
  },
  {
    title: 'CTF Write-ups',
    href: '/ctf-writeups/',
    description:
      'Educational walkthroughs for retired labs and challenges with remediation notes.'
  },
  {
    title: 'CVE Breakdowns',
    href: '/cve-breakdowns/',
    description:
      'Root-cause analyses of vulnerabilities with affected versions, detection, and fixes.'
  }
]

function openSearch() {
  const trigger = document.querySelector<HTMLButtonElement>(
    '.VPNavBarSearch .DocSearch-Button, .VPNavBarSearch button'
  )
  trigger?.click()
}
</script>

<template>
  <main class="osec-home">
    <header class="osec-home-header">
      <p class="osec-home-eyebrow">Community Cybersecurity Knowledge Base</p>
      <h1 class="osec-home-title">OpenSec Docs</h1>
      <p class="osec-home-lead">
        Plain-text, open-source documentation hub for cybersecurity notes, tutorials, guides, tool
        references, CTF write-ups, and CVE breakdowns maintained via pull requests.
      </p>
      <div class="osec-home-actions">
        <a :href="withBase('/getting-started/')" class="osec-btn osec-btn-primary">
          Browse documentation
        </a>
        <a :href="withBase('/meta/contributing')" class="osec-btn">
          Contribute a guide
        </a>
        <button type="button" class="osec-btn osec-btn-search" @click="openSearch">
          <span>Search docs</span>
          <kbd class="osec-kbd">Ctrl K</kbd>
        </button>
      </div>
      <div class="osec-scope-banner">
        <strong>Scope &amp; Licensing:</strong> For educational use, defensive engineering, and
        authorized security testing only. Read
        <a :href="withBase('/getting-started/ethics-and-scope')">Ethics &amp; Legal Scope</a>.
        Code is <a :href="withBase('/meta/licensing')">MIT</a> licensed; documentation content is
        <a :href="withBase('/meta/licensing')">CC-BY-SA-4.0</a>.
      </div>
    </header>

    <section class="osec-home-section" aria-labelledby="topics-heading">
      <h2 id="topics-heading" class="osec-section-heading">Topics</h2>
      <div class="osec-category-grid">
        <article v-for="category in categories" :key="category.title" class="osec-category-card">
          <h3>
            <a :href="withBase(category.href)">{{ category.title }}</a>
          </h3>
          <p class="osec-category-desc">{{ category.description }}</p>
          <p class="osec-category-empty">No articles yet.</p>
        </article>
      </div>
    </section>

    <section class="osec-home-section" aria-labelledby="contribute-heading">
      <h2 id="contribute-heading" class="osec-section-heading">Contribute</h2>
      <p class="osec-category-desc">
        Every page is plain Markdown stored in Git. Anyone can open a pull request to submit the
        first guide in any category.
      </p>
      <div class="osec-contrib-steps">
        <div class="osec-contrib-step">
          <strong>1. Fork &amp; branch</strong>
          <p>Create a branch from <code>main</code> and run the local preview with Node.js.</p>
        </div>
        <div class="osec-contrib-step">
          <strong>2. Write Markdown</strong>
          <p>Copy the article template, include frontmatter, and add your entry to the sidebar.</p>
        </div>
        <div class="osec-contrib-step">
          <strong>3. Validate &amp; open a PR</strong>
          <p>Run <code>npm run check</code> to verify links and frontmatter, then submit for review.</p>
        </div>
      </div>
      <div class="osec-contrib-links">
        <a :href="withBase('/meta/contributing')">Read the Contributing Guide</a>
        <a :href="withBase('/templates/article-template')">Copy the Article Template</a>
        <a :href="withBase('/meta/style-guide')">Style Guide &amp; Frontmatter</a>
        <a :href="withBase('/meta/versioning')">Versioning &amp; Changelog</a>
      </div>
    </section>
  </main>
</template>
