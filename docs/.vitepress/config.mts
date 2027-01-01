import fs from 'node:fs'
import path from 'node:path'
import { createContentLoader, defineConfig, type SiteConfig } from 'vitepress'
import sidebar from './sidebar.json' with { type: 'json' }
import {
  CONTENT_LICENSE,
  CODE_LICENSE,
  REPO_BRANCH,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  SITE_VERSION
} from './siteConfig'

const rawBase = process.env.VITEPRESS_BASE || '/'
const base =
  rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function normalizeDate(raw: unknown): Date {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) return raw
  const parsed = Date.parse(String(raw || ''))
  return Number.isNaN(parsed) ? new Date(0) : new Date(parsed)
}

function buildCanonicalUrl(relativePath: string): string {
  let clean = relativePath.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')
  if (clean && !clean.startsWith('/')) clean = `/${clean}`
  return `${SITE_URL}${clean || '/'}`
}

async function generateFeedAndRobots(siteConfig: SiteConfig) {
  const outDir = siteConfig.outDir
  const robots = [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    ''
  ].join('\n')
  fs.writeFileSync(path.join(outDir, 'robots.txt'), robots, 'utf8')

  const loader = createContentLoader('**/*.md', {
    srcDir: siteConfig.srcDir
  })
  const pages = await loader.load()

  const items = pages
    .filter((p) => {
      const url = p.url
      if (url === '/' || url === '/tags' || url === '/404') return false
      if (url.startsWith('/getting-started/') || url.startsWith('/meta/') || url.startsWith('/templates/')) {
        return false
      }
      if (url.endsWith('/')) return false
      return true
    })
    .sort(
      (a, b) =>
        normalizeDate(b.frontmatter?.updated).getTime() -
        normalizeDate(a.frontmatter?.updated).getTime()
    )
    .slice(0, 50)
    .map((p) => {
      const title = escapeXml(String(p.frontmatter?.title || p.url))
      const description = escapeXml(String(p.frontmatter?.description || ''))
      const link = escapeXml(`${SITE_URL}${p.url}`)
      const pubDate = normalizeDate(p.frontmatter?.updated).toUTCString()
      return [
        '    <item>',
        `      <title>${title}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <description>${description}</description>`,
        `      <pubDate>${pubDate}</pubDate>`,
        '    </item>'
      ].join('\n')
    })

  const rss = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(SITE_TITLE)}</title>`,
    `    <link>${escapeXml(SITE_URL)}</link>`,
    `    <description>${escapeXml(SITE_DESCRIPTION)}</description>`,
    '    <language>en-US</language>',
    `    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n')

  fs.writeFileSync(path.join(outDir, 'feed.xml'), rss, 'utf8')
}

export default defineConfig({
  base,
  lang: 'en-US',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,

  sitemap: {
    hostname: SITE_URL
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_TITLE} RSS Feed`, href: `${base}feed.xml` }],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#0d1117', media: '(prefers-color-scheme: dark)' }]
  ],

  transformHead({ pageData }) {
    const canonical = buildCanonicalUrl(pageData.relativePath)
    const title = pageData.title ? `${pageData.title} | ${SITE_TITLE}` : SITE_TITLE
    const description = pageData.description || SITE_DESCRIPTION
    return [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:type', content: pageData.relativePath === 'index.md' ? 'website' : 'article' }],
      ['meta', { property: 'og:site_name', content: SITE_TITLE }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { name: 'twitter:card', content: 'summary' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }]
    ]
  },

  buildEnd: generateFeedAndRobots,

  markdown: {
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    },
    lineNumbers: false,
    config: (md) => {
      // Prevent Vue template compilation of security payloads such as {{7*7}} or {{{ }}}
      // inside inline Markdown code spans.
      const defaultCodeInline =
        md.renderer.rules.code_inline ??
        ((tokens, idx, options, _env, self) =>
          self.renderToken(tokens, idx, options))

      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        tokens[idx].attrSet('v-pre', '')
        return defaultCodeInline(tokens, idx, options, env, self)
      }
    }
  },

  themeConfig: {
    siteTitle: SITE_TITLE,
    logo: {
      light: '/logo.svg',
      dark: '/logo-dark.svg',
      alt: `${SITE_TITLE} mark`
    },

    nav: [
      { text: 'Docs', link: '/getting-started/' },
      {
        text: 'Topics',
        items: [
          { text: 'Web Security', link: '/web-security/' },
          { text: 'Network Security', link: '/network-security/' },
          { text: 'Defensive Security', link: '/defensive-security/' },
          { text: 'Malware Analysis', link: '/malware-analysis/' },
          { text: 'OSINT', link: '/osint/' },
          { text: 'Tools', link: '/tools/' }
        ]
      },
      { text: 'Write-ups', link: '/ctf-writeups/' },
      { text: 'CVEs', link: '/cve-breakdowns/' },
      { text: 'Contribute', link: '/meta/contributing' },
      {
        text: SITE_VERSION,
        items: [
          { text: `${SITE_VERSION} (Current)`, link: '/meta/versioning' },
          { text: 'Changelog & Policy', link: '/meta/versioning#versioning-policy' },
          { text: 'Releases', link: `${REPO_URL}/releases` }
        ]
      }
    ],

    sidebar,

    outline: {
      level: [2, 3],
      label: 'On this page'
    },

    search: {
      provider: 'local',
      options: {
        detailedView: true,
        miniSearch: {
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: {
              title: 4,
              titles: 2,
              text: 1
            }
          }
        },
        _render: (src, env, md) => {
          const html = md.render(src, env)
          const fm = env.frontmatter || {}
          if (fm.search === false) return ''
          const keywords = [
            ...(Array.isArray(fm.tags) ? fm.tags : []),
            fm.cve,
            fm.owasp,
            fm.type,
            fm.difficulty,
            fm.description
          ]
            .filter(Boolean)
            .map((v) => escapeXml(String(v)))
            .join(' ')
          return keywords ? `${html}\n<p>${keywords}</p>` : html
        },
        translations: {
          button: {
            buttonText: 'Search docs',
            buttonAriaLabel: 'Search documentation'
          },
          modal: {
            displayDetails: 'Display detailed list',
            resetButtonTitle: 'Reset search',
            backButtonTitle: 'Close search',
            noResultsText: 'No results for',
            footer: {
              selectText: 'to select',
              navigateText: 'to navigate',
              closeText: 'to close'
            }
          }
        }
      }
    },

    editLink: {
      pattern: `${REPO_URL}/edit/${REPO_BRANCH}/docs/:path`,
      text: 'Edit this page on GitHub'
    },

    docFooter: {
      prev: 'Previous',
      next: 'Next'
    },

    lastUpdated: {
      text: 'Updated'
    },

    socialLinks: [{ icon: 'github', link: REPO_URL }],

    footer: {
      message: `Code licensed under ${CODE_LICENSE} · Content licensed under ${CONTENT_LICENSE}. Educational and authorized testing use only.`,
      copyright: `${SITE_TITLE} Contributors`
    }
  }
})
