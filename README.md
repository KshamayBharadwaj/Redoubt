# OpenSec Docs

An open-source, community-driven documentation hub for cybersecurity knowledge — notes, cheat sheets, defensive guides, tool references, CTF write-ups, and CVE breakdowns — built with [VitePress](https://vitepress.dev/).

Inspired by the structure and depth of the [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), the navigation clarity of [MDN Web Docs](https://developer.mozilla.org/), and the practical wiki format of community security references.

## Features

- **Minimal, text-first design:** Plain system typography, generous whitespace, hairline borders, high-contrast light and dark modes, zero gradients, and zero unnecessary animations.
- **Fast static output:** Pure static HTML/CSS/JS built with VitePress — zero external runtime dependencies or trackers.
- **Built-in local search:** Full-text client-side search (`Ctrl+K` / `Cmd+K`) powered by MiniSearch, requiring no external search service.
- **Structured navigation:** Unified sidebar tree (`docs/.vitepress/sidebar.json`), accessible breadcrumb trail, right-hand table of contents, and frontmatter metadata bar (`Type`, `Level`, `OWASP`/`CVE`/`CVSS`, `Updated`, `Tags`).
- **Standard Markdown contributions:** CommonMark/GFM Markdown via `markdown-it` (more forgiving than MDX for security payloads and raw examples inside code blocks).
- **Automated PR validation:** `scripts/validate-docs.mjs` enforces required frontmatter, enum values, single H1 headings, internal links, and sidebar sync — wired into GitHub Actions alongside GitHub Pages deployment.

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/        # New article & inaccuracy report forms
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/             # CI validation & GitHub Pages deployment
├── docs/
│   ├── .vitepress/            # Site config, sidebar.json, minimal custom theme
│   ├── getting-started/       # Site guide & ethics/legal scope
│   ├── web-security/          # Empty section ready for contributions
│   ├── network-security/      # Empty section ready for contributions
│   ├── defensive-security/    # Empty section ready for contributions
│   ├── malware-analysis/      # Empty section ready for contributions
│   ├── osint/                 # Empty section ready for contributions
│   ├── tools/                 # Empty section ready for contributions
│   ├── ctf-writeups/          # Empty section ready for contributions
│   ├── cve-breakdowns/        # Empty section ready for contributions
│   ├── templates/             # Copy-paste article template
│   └── meta/                  # Contributing, style guide, versioning, licensing
├── scripts/
│   └── validate-docs.mjs      # Zero-dependency frontmatter, link & sidebar validator
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── LICENSE                    # MIT (code)
└── LICENSE-CONTENT            # CC-BY-SA-4.0 (content)
```

## Local Development

Requirements: **Node.js >= 18** and **npm**.

```bash
npm install
npm run docs:dev       # Start local dev server (http://localhost:5173)
npm run docs:validate  # Validate frontmatter, sidebar sync, and internal links
npm run docs:build     # Production static build -> docs/.vitepress/dist/
npm run docs:preview   # Preview production build locally
npm run check          # Run validator + production build
```

## Customizing for Your Organization / Repo

Before publishing, update `REPO_URL` (and optionally `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_VERSION`) in one file:

- [`docs/.vitepress/siteConfig.ts`](docs/.vitepress/siteConfig.ts)

This automatically updates the GitHub navbar link, **Edit this page on GitHub** links, releases menu, and footer metadata.

## Deployment (GitHub Pages)

1. Push the repository to GitHub with `main` as the default branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` validates docs, builds the static site with the proper subpath base (`VITEPRESS_BASE`), and deploys automatically on pushes to `main`.

## Versioning

OpenSec Docs uses Git tags (`v1.0`, `v1.1`, etc.) for milestone releases alongside the rolling `main` branch. See `docs/meta/versioning.md` for details on building or archiving frozen snapshots under a subpath.

## License

- **Site code, theme, scripts, and configs:** [MIT License](LICENSE)
- **Documentation content & diagrams:** [CC-BY-SA-4.0](LICENSE-CONTENT)

All content is provided strictly for educational, defensive, and authorized security testing purposes.
