# Contributing to Redoubt

Thank you for helping build an open, accurate, and defensive-minded cybersecurity knowledge base.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Scope & Ethics](#scope--ethics)
- [Ways to Contribute](#ways-to-contribute)
- [Local Setup](#local-setup)
- [Adding or Editing a Page](#adding-or-editing-a-page)
- [Validation Checklist](#validation-checklist)
- [Licensing of Contributions](#licensing-of-contributions)

## Code of Conduct

Participation in this project is governed by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Keep technical feedback constructive, factual, and respectful.

## Scope & Ethics

All submissions must align with `docs/getting-started/ethics-and-scope.md`:

- **Educational, defensive, and authorized testing only.**
- Use RFC 2606 placeholder domains (`example.com`, `example.org`, `app.example.internal`) and RFC 5737 / lab IP ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `10.10.10.0/24`).
- Do **not** submit weaponized malware, live exploit kits, zero-days without coordinated disclosure, leaked credentials, PII, or spoilers for active CTF competitions.
- Always pair vulnerability explanations or offensive techniques with detection signals and concrete remediation guidance.
- Defang malicious indicators (`hxxps://bad[.]example`, `203[.]0[.]113[.]42`).

## Ways to Contribute

- **Small fixes:** Click **Edit this page on GitHub** at the bottom of any article to fix typos, broken flags, or outdated references directly in the browser.
- **New articles & cheat sheets:** Add a Markdown file in the matching topic folder under `docs/` using `docs/templates/article-template.md`.
- **Propose a topic or report an inaccuracy:** Open an issue using the structured templates under `.github/ISSUE_TEMPLATE/`.
- **Site improvements:** Improve accessibility, search metadata, validation checks, or documentation build workflows.

## Local Setup

Requirements: **Node.js >= 18** and **npm**.

```bash
git clone https://github.com/<your-username>/Redoubt.git
cd Redoubt
npm install
npm run docs:dev
```

The local preview starts on `http://localhost:5173`. Keep the dev server bound to localhost and do not expose it directly to untrusted networks.

## Adding or Editing a Page

1. Create a branch from `main`:
   ```bash
   git checkout -b docs/add-ssrf-cheat-sheet
   ```
2. Scaffold a new page (or copy `docs/templates/article-template.md`):
   ```bash
   npm run new-article -- web-security ssrf "Server-Side Request Forgery" "Cheat Sheet" Intermediate
   ```
   This creates the Markdown stub with today's date and registers it in `docs/.vitepress/sidebar.json`. Category `index.md` tables and `/tags` update automatically at build time.
3. Fill in the required YAML frontmatter:
   - `title` — short page title (matching the H1 and sidebar entry)
   - `description` — concise one-sentence summary
   - `type` — `Cheat Sheet`, `Guide`, `Methodology`, `Reference`, `Write-up`, `CVE Analysis`, `Index`, `Policy`, or `Template`
   - `difficulty` — `Beginner`, `Intermediate`, or `Advanced`
   - `updated` — ISO date (`YYYY-MM-DD`)
   - Optional: `tags`, `owasp`, `cve`, `cvss`
4. Confirm your new page is listed in `docs/.vitepress/sidebar.json` (automatic if you used `npm run new-article`).
5. Follow the formatting rules in `docs/meta/style-guide.md`:
   - Exactly one `# H1` heading per page.
   - Always label fenced code blocks (`bash`, `python`, `http`, `yaml`, `sql`, `text`).
   - Wrap raw HTML or template tokens (`<script>`, `{{7*7}}`, `${jndi:...}`) in inline code or fenced blocks.
   - Use clean internal links without `.md` or `.html` extensions (e.g., `[Web Security](/web-security/)`).

## Validation Checklist

Before opening a pull request, run:

```bash
npm run check
```

This executes:

1. `npm run docs:validate` (`scripts/validate-docs.mjs`) — verifies YAML frontmatter, allowed enum values, dates, freshness warnings, single H1 and heading hierarchy, secret/public-IP hygiene, internal links, and synchronization with `docs/.vitepress/sidebar.json`.
2. `npm run docs:build` — builds the full static site via VitePress with strict dead-link checking (`ignoreDeadLinks: false`).

## Review Process

Pull requests are checked for:

- Technical accuracy and verified references.
- Defensive balance and authorized-use framing.
- Clear, plain, fluff-free writing.
- Passing CI build and validator checks.

## Licensing of Contributions

By submitting a pull request, you certify that you have the right to submit the material and agree that:

- Code, theme files, scripts, and configuration are licensed under the **MIT License** (`LICENSE`).
- Documentation text, examples, and diagrams are licensed under **Creative Commons Attribution-ShareAlike 4.0 International (CC-BY-SA-4.0)** (`LICENSE-CONTENT`).

Do not copy protected text verbatim from books, paid training courses, or third-party articles without compatible licensing and attribution.
