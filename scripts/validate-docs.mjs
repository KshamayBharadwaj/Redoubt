#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')
const SIDEBAR_PATH = path.join(DOCS_DIR, '.vitepress', 'sidebar.json')
const STRICT = process.argv.includes('--strict')

const REQUIRED_FIELDS = ['title', 'description', 'type', 'difficulty', 'updated']
const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])
const ALLOWED_TYPES = new Set([
  'Cheat Sheet',
  'Guide',
  'Methodology',
  'Reference',
  'Write-up',
  'CVE Analysis',
  'Index',
  'Policy',
  'Template'
])
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MAX_AGE_DAYS = 365

// Basic high-confidence secret patterns to catch accidental credential commits in PRs.
const SECRET_PATTERNS = [
  { name: 'AWS Access Key ID', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub Token', re: /\bgh[pousr]_[A-Za-z0-9_]{36,}\b/ },
  { name: 'Slack Token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ }
]

const IPV4_RE = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g

const errors = []
const warnings = []

function isSafeIp(a, b, c, d) {
  if ([a, b, c, d].some((n) => n < 0 || n > 255)) return true // not an IPv4 address (e.g., version)
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 192 && b === 0 && c === 2) return true // RFC 5737 TEST-NET-1
  if (a === 198 && b === 51 && c === 100) return true // RFC 5737 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true // RFC 5737 TEST-NET-3
  if (a === 255 && b === 255 && c === 255 && d === 255) return true
  if (a === 1 && b === 1 && c === 1 && d === 1) return true // DNS example
  if (a === 8 && b === 8 && c === 8 && d === 8) return true // DNS example
  if (a === 9 && b === 9 && c === 9 && d === 9) return true // DNS example
  return false
}

function walkMarkdown(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkMarkdown(full))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full)
    }
  }
  return results
}

function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: null, body: normalized }
  }
  const endIdx = normalized.indexOf('\n---\n', 4)
  if (endIdx === -1) {
    return { data: null, body: normalized }
  }
  const raw = normalized.slice(4, endIdx)
  const body = normalized.slice(endIdx + 5)
  const data = {}
  let currentKey = null

  for (const line of raw.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const listMatch = line.match(/^\s*-\s+(.*)$/)
    if (listMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = []
      data[currentKey].push(stripQuotes(listMatch[1].trim()))
      continue
    }
    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (kvMatch) {
      currentKey = kvMatch[1]
      const value = kvMatch[2].trim()
      data[currentKey] = value === '' ? [] : stripQuotes(value)
    }
  }
  return { data, body }
}

function stripQuotes(val) {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1)
  }
  return val
}

function stripCodeBlocks(markdown) {
  const lines = markdown.split('\n')
  const out = []
  let fence = null

  for (const line of lines) {
    const match = line.match(/^(\s*)(`{3,}|~{3,})/)
    if (match) {
      const marker = match[2]
      if (!fence) {
        fence = marker
        continue
      }
      if (marker[0] === fence[0] && marker.length >= fence.length) {
        fence = null
        continue
      }
    }
    if (!fence) out.push(line)
  }
  return out.join('\n')
}

function filePathToRoute(filePath) {
  let rel = path.relative(DOCS_DIR, filePath).split(path.sep).join('/')
  rel = rel.replace(/\.md$/, '')
  if (rel === 'index') return '/'
  if (rel.endsWith('/index')) return '/' + rel.slice(0, -'index'.length)
  return '/' + rel
}

function routeToFileCandidates(route) {
  const clean = route.replace(/#.*$/, '').replace(/\?.*$/, '').replace(/\.html$/, '')
  if (clean === '/') return [path.join(DOCS_DIR, 'index.md')]
  const trimmed = clean.replace(/^\/+/, '').replace(/\/+$/, '')
  return [
    path.join(DOCS_DIR, `${trimmed}.md`),
    path.join(DOCS_DIR, trimmed, 'index.md')
  ]
}

const mdFiles = walkMarkdown(DOCS_DIR)
const existingRoutes = new Set(mdFiles.map(filePathToRoute))
const nowMs = Date.now()

// 1. Validate every Markdown file
for (const file of mdFiles) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/')
  const content = fs.readFileSync(file, 'utf8')
  const { data, body } = parseFrontmatter(content)

  // Secret scan across entire file (including code blocks)
  for (const rule of SECRET_PATTERNS) {
    if (rule.re.test(content)) {
      errors.push(`${rel}: potential secret detected (${rule.name})`)
    }
  }

  if (!data) {
    errors.push(`${rel}: missing or unclosed YAML frontmatter`)
    continue
  }

  const isHome = rel === 'docs/index.md'
  if (!isHome) {
    for (const field of REQUIRED_FIELDS) {
      if (!data[field] || (Array.isArray(data[field]) && data[field].length === 0)) {
        errors.push(`${rel}: missing required frontmatter field "${field}"`)
      }
    }

    if (data.type && !ALLOWED_TYPES.has(data.type)) {
      warnings.push(
        `${rel}: unexpected type "${data.type}" (expected one of: ${[...ALLOWED_TYPES].join(', ')})`
      )
    }

    if (data.difficulty && !ALLOWED_DIFFICULTIES.has(data.difficulty)) {
      errors.push(
        `${rel}: invalid difficulty "${data.difficulty}" (expected Beginner, Intermediate, or Advanced)`
      )
    }

    if (data.updated) {
      if (!ISO_DATE_RE.test(data.updated)) {
        errors.push(`${rel}: invalid updated date "${data.updated}" (expected YYYY-MM-DD)`)
      } else {
        const updatedMs = Date.parse(`${data.updated}T00:00:00Z`)
        const ageDays = (nowMs - updatedMs) / (1000 * 60 * 60 * 24)
        if (!Number.isNaN(ageDays) && ageDays > MAX_AGE_DAYS) {
          warnings.push(
            `${rel}: content last updated ${Math.floor(ageDays)} days ago (${data.updated}) — consider reviewing`
          )
        }
      }
    }

    const prose = stripCodeBlocks(body)
    const headings = [...prose.matchAll(/^(#{1,6})\s+.+$/gm)]
    const h1Count = headings.filter((h) => h[1].length === 1).length
    if (h1Count !== 1) {
      errors.push(`${rel}: expected exactly 1 H1 heading, found ${h1Count}`)
    }

    // Check heading hierarchy (disallow jumping e.g. H2 -> H4)
    let prevLevel = 0
    for (const h of headings) {
      const level = h[1].length
      if (prevLevel > 0 && level > prevLevel + 1) {
        errors.push(`${rel}: heading level skipped (H${prevLevel} -> H${level})`)
      }
      prevLevel = level
    }
  }

  // Prose checks (outside fenced code blocks and inline code spans)
  const proseNoInline = stripCodeBlocks(body).replace(/`[^`\n]+`/g, '')

  // Warn on unescaped Vue interpolation or raw <script> tags outside code spans
  if (/\{\{[^}]+\}\}/.test(proseNoInline)) {
    warnings.push(
      `${rel}: raw "{{ ... }}" outside code span — wrap in backticks or a fenced block to avoid Vue compilation issues`
    )
  }
  if (/<script\b/i.test(proseNoInline)) {
    errors.push(
      `${rel}: raw <script> tag outside code span — wrap in backticks or a fenced block`
    )
  }

  // Warn on potential non-documentation public IPv4 literals
  for (const match of body.matchAll(IPV4_RE)) {
    const octets = match.slice(1, 5).map(Number)
    if (!isSafeIp(...octets)) {
      warnings.push(
        `${rel}: non-documentation IPv4 "${match[0]}" found — prefer RFC 5737 ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24)`
      )
      break
    }
  }

  // Validate internal Markdown links
  const linkRe = /\[[^\]]*\]\((\/[^)\s]*)\)/g
  for (const match of proseNoInline.matchAll(linkRe)) {
    const rawTarget = match[1]
    if (rawTarget.startsWith('//')) continue
    const cleanTarget = rawTarget.replace(/#.*$/, '').replace(/\?.*$/, '')
    if (!cleanTarget) continue
    const candidates = routeToFileCandidates(cleanTarget)
    const staticAsset = path.join(DOCS_DIR, 'public', cleanTarget.replace(/^\/+/, ''))
    const exists =
      candidates.some((c) => fs.existsSync(c)) ||
      (fs.existsSync(staticAsset) && fs.statSync(staticAsset).isFile())
    if (!exists) {
      errors.push(`${rel}: broken internal link "${rawTarget}"`)
    }
  }
}

// 2. Validate sidebar.json links and orphan pages
if (!fs.existsSync(SIDEBAR_PATH)) {
  errors.push('docs/.vitepress/sidebar.json is missing')
} else {
  const sidebar = JSON.parse(fs.readFileSync(SIDEBAR_PATH, 'utf8'))
  const sidebarRoutes = new Set()

  function validateSidebarItems(items, context) {
    for (const item of items) {
      if (!item || !item.text) {
        errors.push(`sidebar.json: invalid item in "${context}"`)
        continue
      }
      if (item.link) {
        sidebarRoutes.add(item.link)
        const candidates = routeToFileCandidates(item.link)
        if (!candidates.some((c) => fs.existsSync(c))) {
          errors.push(
            `sidebar.json: "${item.text}" points to missing route "${item.link}"`
          )
        }
      }
      if (Array.isArray(item.items)) {
        validateSidebarItems(item.items, item.text)
      } else if (!item.link) {
        errors.push(`sidebar.json: "${item.text}" in "${context}" has neither link nor items`)
      }
    }
  }

  for (const group of sidebar) {
    if (!group.text || !Array.isArray(group.items)) {
      errors.push(`sidebar.json: invalid group "${JSON.stringify(group)}"`)
      continue
    }
    validateSidebarItems(group.items, group.text)
  }

  for (const route of existingRoutes) {
    if (route === '/') continue
    if (!sidebarRoutes.has(route)) {
      warnings.push(
        `Orphan doc not listed in docs/.vitepress/sidebar.json: "${route}"`
      )
    }
  }
}

if (warnings.length > 0) {
  console.warn(`Warnings (${warnings.length}):`)
  for (const w of warnings) console.warn(`  - ${w}`)
}

if (errors.length > 0 || (STRICT && warnings.length > 0)) {
  console.error(
    `Validation failed with ${errors.length} error(s)${STRICT ? ` and ${warnings.length} warning(s) (--strict)` : ''}:`
  )
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

console.log(
  `Validation passed: ${mdFiles.length} Markdown files checked, sidebar synchronized, 0 errors.`
)
