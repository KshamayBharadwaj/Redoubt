<script setup lang="ts">
import { withBase } from 'vitepress'

const links = [
  { label: 'Web Security', href: '/web-security/' },
  { label: 'Network Security', href: '/network-security/' },
  { label: 'Defensive Security', href: '/defensive-security/' },
  { label: 'Malware Analysis', href: '/malware-analysis/' },
  { label: 'OSINT', href: '/osint/' },
  { label: 'Tools', href: '/tools/' },
  { label: 'CTF Write-ups', href: '/ctf-writeups/' },
  { label: 'CVE Breakdowns', href: '/cve-breakdowns/' }
]

function openSearch() {
  const trigger = document.querySelector<HTMLButtonElement>(
    '.VPNavBarSearch .DocSearch-Button, .VPNavBarSearch button'
  )
  trigger?.click()
}
</script>

<template>
  <main class="redoubt-not-found">
    <p class="redoubt-home-eyebrow">404</p>
    <h1>Page not found</h1>
    <p class="redoubt-home-lead">
      This page does not exist or may have moved. Search the documentation or pick a topic below.
    </p>

    <div class="redoubt-home-actions">
      <a :href="withBase('/')" class="redoubt-btn redoubt-btn-primary">Back to home</a>
      <button type="button" class="redoubt-btn" @click="openSearch">Search docs</button>
    </div>

    <ul class="redoubt-not-found-links">
      <li v-for="link in links" :key="link.href">
        <a :href="withBase(link.href)">{{ link.label }}</a>
      </li>
    </ul>
  </main>
</template>
