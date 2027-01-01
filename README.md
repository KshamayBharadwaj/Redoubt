# Redoubt

An open-source, community-driven documentation hub for cybersecurity knowledge — notes, cheat sheets, defensive guides, tool references, CTF write-ups, and CVE breakdowns — built with [VitePress](https://vitepress.dev/).

Inspired by the structure and depth of the [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), the navigation clarity of [MDN Web Docs](https://developer.mozilla.org/), and the practical wiki format of community security references.

## Features

- **Minimal, text-first design:** Plain system typography (unused bundled Inter fonts excluded), generous whitespace, hairline borders, high-contrast light and dark modes, zero gradients, and zero unnecessary animations.
- **Fast static output:** Pure static HTML/CSS/JS built with VitePress — zero external runtime dependencies or trackers.
- **Built-in local search:** Full-text client-side search (`Ctrl+K` / `⌘+K`) powered by MiniSearch with boosted titles and indexed frontmatter (`tags`, `cve`, `owasp`, `type`, `difficulty`).
- **Structured navigation & discovery:** Unified sidebar tree (`docs/.vitepress/sidebar.json`), accessible breadcrumb trail (`aria-current="page"` + auto-scroll active item), clickable frontmatter tags, `/tags` filter index, auto-generated category tables (`docs/.vitepress/docs.data.ts`), custom 404 page, RSS feed (`feed.xml`), `sitemap.xml`, and `robots.txt`.
- **Standard Markdown contributions:** CommonMark/GFM Markdown via `markdown-it` with inline `v-pre` handling for raw security payloads, plus an article scaffolder (`npm run new-article`).
- **Automated PR validation & supply-chain hardening:** `scripts/validate-docs.mjs` enforces required frontmatter, heading hierarchy, secret/non-RFC-5737 IP checks, freshness warnings, internal links, and sidebar sync. GitHub Actions are pinned to commit SHAs, paired with Dependabot, `CODEOWNERS`, scheduled external link checks (`lychee`), Pages deployment, and tag-triggered offline release archives.

## Project Structure

```text
.
├── .github/
│   ├── CODEOWNERS             # Maintainer review rules for site infra & CI
│   ├── dependabot.yml         # Weekly npm & github-actions updates
│   ├── ISSUE_TEMPLATE/        # New article & inaccuracy report forms
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/             # CI, Pages deploy, weekly link check & tag releases
├── docs/
│   ├── .vitepress/            # Site config, docs.data.ts, sidebar.json, custom theme
│   ├── public/                # Brand marks & optional _headers (Cloudflare/Netlify)
│   ├── tags.md                # Auto-generated tag browse & filter page
│   ├── getting-started/       # Site guide & ethics/legal scope
│   ├── web-security/          # Auto-indexed section ready for contributions
│   ├── network-security/      # Auto-indexed section ready for contributions
│   ├── defensive-security/    # Auto-indexed section ready for contributions
│   ├── malware-analysis/      # Auto-indexed section ready for contributions
│   ├── osint/                 # Auto-indexed section ready for contributions
│   ├── tools/                 # Auto-indexed section ready for contributions
│   ├── ctf-writeups/          # Auto-indexed section ready for contributions
│   ├── cve-breakdowns/        # Auto-indexed section ready for contributions
│   ├── templates/             # Copy-paste article template
│   └── meta/                  # Contributing, style guide, versioning, licensing
├── scripts/
│   ├── new-article.mjs        # CLI scaffolder (file + sidebar registration)
│   └── validate-docs.mjs      # Frontmatter, links, headings, secrets & hygiene checks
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
npm run new-article -- web-security ssrf "Server-Side Request Forgery" "Cheat Sheet" Intermediate
npm run docs:validate  # Validate frontmatter, sidebar, links, headings & hygiene
npm run docs:build     # Production static build -> docs/.vitepress/dist/
npm run docs:preview   # Preview production build locally
npm run check          # Run validator + production build
```

## Customizing for Your Organization / Repo

Before publishing, update `REPO_URL` and `SITE_URL` (and optionally `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_VERSION`) in one file, and replace `@KshamayBharadwaj` in `.github/CODEOWNERS`:

- [`docs/.vitepress/siteConfig.ts`](docs/.vitepress/siteConfig.ts)

This automatically updates the GitHub navbar link, **Edit this page on GitHub** links, releases menu, canonical URLs, `sitemap.xml`, `robots.txt`, and `feed.xml`.

## Deployment & Repository Hardening

1. Push the repository to GitHub with `main` as the default branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions** (deploys via `.github/workflows/deploy.yml`).
3. In **Settings → Branches**, protect `main` and require the `validate-and-build` CI check before merging PRs.
4. For optional security response headers (not supported by GitHub Pages), deploy `docs/.vitepress/dist/` on Cloudflare Pages or Netlify — `docs/public/_headers` is included automatically.
5. Push a `v*` Git tag (e.g., `git tag v1.0 && git push origin v1.0`) to trigger `.github/workflows/release.yml`, which publishes an offline `.tar.gz` snapshot + SHA-256 checksum on GitHub Releases.

## Versioning

Redoubt uses Git tags (`v1.0`, `v1.1`, etc.) for milestone releases alongside the rolling `main` branch. See `docs/meta/versioning.md` for details on building or archiving frozen snapshots under a subpath.

## License

- **Site code, theme, scripts, and configs:** [MIT License](LICENSE)
- **Documentation content & diagrams:** [CC-BY-SA-4.0](LICENSE-CONTENT)

All content is provided strictly for educational, defensive, and authorized security testing purposes.
