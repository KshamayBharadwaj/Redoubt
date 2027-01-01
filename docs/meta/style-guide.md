---
title: Style Guide & Frontmatter
description: Writing conventions, required YAML frontmatter fields, Markdown guidelines, and safe placeholder rules.
type: Policy
difficulty: Beginner
updated: 2027-01-01
tags:
  - style-guide
  - frontmatter
  - markdown
---

# Style Guide & Frontmatter

Consistent structure helps readers scan under time pressure and keeps automated validation reliable across contributions.

## Required Frontmatter

Every documentation page under `docs/` (except `docs/index.md`) must include YAML frontmatter with the following fields:

| Field | Required | Allowed / Example Values |
| --- | --- | --- |
| `title` | Yes | Short page title (matches sidebar entry and H1) |
| `description` | Yes | Concise 1-sentence summary |
| `type` | Yes | `Cheat Sheet`, `Guide`, `Methodology`, `Reference`, `Write-up`, `CVE Analysis`, `Index`, `Policy`, `Template` |
| `difficulty` | Yes | `Beginner`, `Intermediate`, `Advanced` |
| `updated` | Yes | ISO date `YYYY-MM-DD` |
| `tags` | Optional | Lowercase hyphenated YAML list |
| `owasp` | Optional | e.g., `A03:2021` |
| `cve` | Optional | e.g., `CVE-2021-44228` |
| `cvss` | Optional | Quoted string, e.g., `"10.0"` |

## Writing Tone

- **Direct and factual:** Prefer short paragraphs, bullet lists, and scannable tables over essays.
- **No fluff or hype:** Avoid emojis, clickbait titles, or filler phrases.
- **Show commands you tested:** Always specify language identifiers on fenced code blocks (`bash`, `python`, `http`, `yaml`, `sql`, `text`).
- **Keep headings clean:** Use exactly one `# H1` per page; nest subsections sequentially (`##` → `###`).
- **Defang malicious indicators:** Write `hxxps://bad[.]example` and `203[.]0[.]113[.]42` for IOCs in malware or incident write-ups.

## Placeholder Addresses & Domains

Never commit real client domains, private internal infrastructure details, or unauthorized target IPs:

- **Domains (RFC 2606):** `example.com`, `example.org`, `app.example.internal`
- **IPv4 Documentation Ranges (RFC 5737):** `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`
- **Lab Subnets:** `10.10.10.0/24`

## VitePress Markdown Notes

- Always wrap raw HTML/template tokens like `<script>`, `{{7*7}}`, or `${jndi:...}` in inline backticks or fenced code blocks so they render literally instead of being parsed by Markdown/Vue.
- Use clean absolute internal links without `.md` or `.html` extensions (e.g., `[Web Security](/web-security/)`).
- Callouts use standard VitePress container syntax: `::: info`, `::: tip`, `::: warning`, `::: danger`.
