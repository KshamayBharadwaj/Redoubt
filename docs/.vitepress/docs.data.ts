import { createContentLoader } from 'vitepress'

export interface DocEntry {
  url: string
  title: string
  description: string
  category: string
  type: string
  difficulty: string
  updated: string
  tags: string[]
  owasp?: string
  cve?: string
  cvss?: string
}

const EXCLUDED_PREFIXES = ['/getting-started/', '/meta/', '/templates/']
const EXCLUDED_EXACT = new Set(['/', '/tags', '/404'])

function normalizeDate(raw: unknown): string {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  const str = String(raw || '')
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : ''
}

function getCategory(url: string): string {
  const parts = url.split('/').filter(Boolean)
  return parts.length > 0 ? parts[0] : ''
}

declare const data: DocEntry[]
export { data }

export default createContentLoader('**/*.md', {
  transform(rawPages): DocEntry[] {
    return rawPages
      .filter((page) => {
        const url = page.url
        if (EXCLUDED_EXACT.has(url)) return false
        if (EXCLUDED_PREFIXES.some((prefix) => url.startsWith(prefix))) return false
        // Exclude category overview index pages (e.g. /web-security/)
        if (url.endsWith('/')) return false
        return true
      })
      .map((page) => {
        const fm = page.frontmatter || {}
        return {
          url: page.url,
          title: String(fm.title || page.url),
          description: String(fm.description || ''),
          category: getCategory(page.url),
          type: String(fm.type || 'Guide'),
          difficulty: String(fm.difficulty || 'Beginner'),
          updated: normalizeDate(fm.updated),
          tags: Array.isArray(fm.tags) ? fm.tags.map((t) => String(t).toLowerCase()) : [],
          owasp: fm.owasp ? String(fm.owasp) : undefined,
          cve: fm.cve ? String(fm.cve) : undefined,
          cvss: fm.cvss ? String(fm.cvss) : undefined
        }
      })
      .sort((a, b) => {
        const byDate = b.updated.localeCompare(a.updated)
        return byDate !== 0 ? byDate : a.title.localeCompare(b.title)
      })
  }
})
