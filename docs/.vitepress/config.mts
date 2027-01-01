import { defineConfig } from 'vitepress'
import sidebar from './sidebar.json' with { type: 'json' }
import {
  CONTENT_LICENSE,
  CODE_LICENSE,
  REPO_BRANCH,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_VERSION
} from './siteConfig'

const rawBase = process.env.VITEPRESS_BASE || '/'
const base =
  rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

export default defineConfig({
  base,
  lang: 'en-US',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#0d1117', media: '(prefers-color-scheme: dark)' }]
  ],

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
