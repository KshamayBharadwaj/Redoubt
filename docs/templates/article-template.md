---
title: Article Template
description: Copy-paste Markdown starter template for new OpenSec Docs cheat sheets, guides, tool references, and write-ups.
type: Template
difficulty: Beginner
updated: 2027-01-01
tags:
  - template
  - contributing
---

# Article Template

Copy the Markdown block below into a new file under the appropriate topic directory (for example, `docs/web-security/ssrf.md`), replace the placeholder text, and register the page in `docs/.vitepress/sidebar.json`.

````markdown
---
title: Short Descriptive Title
description: One-sentence summary displayed in search results and metadata.
type: Cheat Sheet
difficulty: Intermediate
updated: 2027-01-01
tags:
  - topic-tag
  - secondary-tag
# Optional standard identifiers:
# owasp: A10:2021
# cve: CVE-YYYY-NNNNN
# cvss: "8.8"
---

# Short Descriptive Title

Opening 1–2 sentence definition explaining what the topic or vulnerability is, why it matters, and who this note is written for.

::: info Scope
State whether examples require an isolated lab or explicit written authorization. Use `example.com` and RFC 5737 IPs (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`).
:::

## How It Works

Concise explanation with a minimal safe example.

```text
# Replace with diagram, HTTP request, or command
```

## Detection & Verification

Explain how to verify the condition safely in an authorized environment and what log/network signals defenders should monitor.

```bash
# Replace with reproducible command using placeholder hosts
```

## Remediation / Hardening

Provide concrete, prioritized controls (primary fix first, defense in depth second).

1. **Primary fix:** ...
2. **Secondary control:** ...

## Quick Review Checklist

- [ ] Specific, verifiable check #1.
- [ ] Specific, verifiable check #2.
- [ ] Specific, verifiable check #3.

## References

- [Primary vendor or standard documentation](https://example.com)
````

## After Creating Your File

1. Add `{ "text": "Short Descriptive Title", "link": "/category/your-file" }` to the matching section in `docs/.vitepress/sidebar.json`.
2. Optionally add a row or link to that section's `index.md` overview page.
3. Run `npm run check` locally to validate frontmatter, links, and the production build.
