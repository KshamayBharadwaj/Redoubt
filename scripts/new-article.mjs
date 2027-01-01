#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DOCS_DIR = path.join(ROOT, 'docs')
const SIDEBAR_PATH = path.join(DOCS_DIR, '.vitepress', 'sidebar.json')

const CATEGORY_MAP = new Map([
  ['web-security', 'Web Security'],
  ['network-security', 'Network Security'],
  ['defensive-security', 'Defensive Security'],
  ['malware-analysis', 'Malware Analysis'],
  ['osint', 'OSINT'],
  ['tools', 'Tools'],
  ['ctf-writeups', 'CTF Write-ups'],
  ['cve-breakdowns', 'CVE Breakdowns']
])

const ALLOWED_TYPES = new Set([
  'Cheat Sheet',
  'Guide',
  'Methodology',
  'Reference',
  'Write-up',
  'CVE Analysis'
])

const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])

function usage() {
  console.log(`Usage:
  npm run new-article -- <category> <slug> "<Title>" [type] [difficulty]

Categories:
  ${[...CATEGORY_MAP.keys()].join(', ')}

Types (default: Guide):
  ${[...ALLOWED_TYPES].join(', ')}

Difficulties (default: Beginner):
  ${[...ALLOWED_DIFFICULTIES].join(', ')}

Example:
  npm run new-article -- web-security ssrf "Server-Side Request Forgery" "Cheat Sheet" Intermediate`)
}

const args = process.argv.slice(2)
if (args.length < 3 || args.includes('--help') || args.includes('-h')) {
  usage()
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1)
}

const [category, slug, title, type = 'Guide', difficulty = 'Beginner'] = args

if (!CATEGORY_MAP.has(category)) {
  console.error(`Error: unknown category "${category}".`)
  usage()
  process.exit(1)
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(
    `Error: slug "${slug}" must be lowercase kebab-case (a-z, 0-9, single hyphens).`
  )
  process.exit(1)
}

if (slug === 'index') {
  console.error('Error: slug cannot be "index".')
  process.exit(1)
}

if (!ALLOWED_TYPES.has(type)) {
  console.error(
    `Error: invalid type "${type}". Allowed: ${[...ALLOWED_TYPES].join(', ')}`
  )
  process.exit(1)
}

if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
  console.error(
    `Error: invalid difficulty "${difficulty}". Allowed: ${[...ALLOWED_DIFFICULTIES].join(', ')}`
  )
  process.exit(1)
}

const targetDir = path.join(DOCS_DIR, category)
const targetFile = path.join(targetDir, `${slug}.md`)
const resolvedTarget = path.resolve(targetFile)
if (!resolvedTarget.startsWith(path.resolve(DOCS_DIR) + path.sep)) {
  console.error('Error: target path escapes docs directory.')
  process.exit(1)
}

if (fs.existsSync(resolvedTarget)) {
  console.error(`Error: file already exists: ${path.relative(ROOT, resolvedTarget)}`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const safeTitle = title.trim().replaceAll('"', '\\"')
const content = `---
title: "${safeTitle}"
description: Concise one-sentence summary of ${safeTitle}.
type: ${type}
difficulty: ${difficulty}
updated: ${today}
tags:
  - ${category}
---

# ${title.trim()}

Opening summary explaining what this topic covers, why it matters, and who it is for.

::: info Scope
State whether examples require an isolated lab or explicit written authorization. Use RFC 2606 domains (\`example.com\`) and RFC 5737 IPs (\`192.0.2.0/24\`, \`198.51.100.0/24\`, \`203.0.113.0/24\`).
:::

## How It Works

Concise explanation with a minimal safe example.

## Detection & Verification

Explain how to verify safely in an authorized environment and what signals defenders should monitor.

## Remediation / Hardening

Provide prioritized defensive controls.

## References

- [Primary documentation](https://example.com)
`

fs.mkdirSync(targetDir, { recursive: true })
fs.writeFileSync(resolvedTarget, content, 'utf8')

const sidebar = JSON.parse(fs.readFileSync(SIDEBAR_PATH, 'utf8'))
const categoryTitle = CATEGORY_MAP.get(category)
const link = `/${category}/${slug}`

function findSidebarNode(items, text) {
  for (const item of items) {
    if (item.text === text) return item
    if (Array.isArray(item.items)) {
      const found = findSidebarNode(item.items, text)
      if (found) return found
    }
  }
  return null
}

const categoryNode = findSidebarNode(sidebar, categoryTitle)
if (!categoryNode) {
  console.error(`Error: sidebar entry "${categoryTitle}" not found in sidebar.json.`)
  process.exit(1)
}

if (!Array.isArray(categoryNode.items)) {
  categoryNode.items = []
  categoryNode.collapsed = false
}

if (!categoryNode.items.some((item) => item.link === link)) {
  categoryNode.items.push({ text: title.trim(), link })
  fs.writeFileSync(SIDEBAR_PATH, JSON.stringify(sidebar, null, 2) + '\n', 'utf8')
}

console.log(`Created ${path.relative(ROOT, resolvedTarget)} and registered ${link} in sidebar.json.`)
console.log('Edit the file, then run "npm run check" before opening a pull request.')
