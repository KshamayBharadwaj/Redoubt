#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')
const SIDEBAR_PATH = path.join(DOCS_DIR, '.vitepress', 'sidebar.json')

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

const errors = []
const warnings = []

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

// 1. Validate every Markdown file's frontmatter, H1, and internal links
for (const file of mdFiles) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/')
  const content = fs.readFileSync(file, 'utf8')
  const { data, body } = parseFrontmatter(content)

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

    if (data.updated && !ISO_DATE_RE.test(data.updated)) {
      errors.push(`${rel}: invalid updated date "${data.updated}" (expected YYYY-MM-DD)`)
    }

    const prose = stripCodeBlocks(body)
    const h1Matches = prose.match(/^# .+$/gm) || []
    if (h1Matches.length !== 1) {
      errors.push(`${rel}: expected exactly 1 H1 heading, found ${h1Matches.length}`)
    }
  }

  // Validate internal Markdown links outside fenced code blocks
  const proseForLinks = stripCodeBlocks(body).replace(/`[^`\n]+`/g, '')
  const linkRe = /\[[^\]]*\]\((\/[^)\s]*)\)/g
  for (const match of proseForLinks.matchAll(linkRe)) {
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

  for (const group of sidebar) {
    if (!group.text || !Array.isArray(group.items)) {
      errors.push(`sidebar.json: invalid group "${JSON.stringify(group)}"`)
      continue
    }
    for (const item of group.items) {
      if (!item.text || !item.link) {
        errors.push(`sidebar.json: invalid item in "${group.text}"`)
        continue
      }
      sidebarRoutes.add(item.link)
      const candidates = routeToFileCandidates(item.link)
      if (!candidates.some((c) => fs.existsSync(c))) {
        errors.push(
          `sidebar.json: "${item.text}" points to missing route "${item.link}"`
        )
      }
    }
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

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

console.log(
  `Validation passed: ${mdFiles.length} Markdown files checked, sidebar synchronized, 0 errors.`
)
