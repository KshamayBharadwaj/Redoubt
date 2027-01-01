---
title: Versioning & Changelog
description: How releases and documentation snapshots are versioned using Git tags, branches, and changelogs.
type: Policy
difficulty: Beginner
updated: 2027-01-01
tags:
  - versioning
  - changelog
  - releases
---

# Versioning & Changelog

Redoubt is a living knowledge base deployed from the `main` branch, paired with tagged milestone snapshots for reproducible citations and offline mirrors.

## Versioning Policy

We follow a lightweight Git-based versioning model (similar to OWASP Cheat Sheet Series and MDN archives):

- **Rolling `main` branch (`latest`):** Contains the newest reviewed guides, flag corrections, and CVE updates.
- **Tagged milestone releases (`v1.0`, `v1.1`, `v2.0`):** Cut whenever a major reorganization, schema change, or substantial content milestone ships. Readers can pin or build any historical edition directly from its Git tag.
- **Offline release archives:** Pushing a `v*` Git tag triggers `.github/workflows/release.yml`, which validates the docs, builds a clean root-path static bundle, and publishes `redoubt-<tag>.tar.gz` plus its SHA-256 checksum on GitHub Releases for air-gapped mirrors.
- **Versioned static snapshots (optional):** Maintainers publishing long-term frozen archives alongside `latest` can deploy each tagged build under a subpath by setting `VITEPRESS_BASE=/v1.0/` during `npm run docs:build`, and adding the link to the version selector in `docs/.vitepress/config.mts`.

## Building a Specific Snapshot Locally

```bash
git checkout v1.0
npm ci
npm run docs:build
# Output is written to docs/.vitepress/dist/
```

## Changelog

### v1.0 — 2027-01-01

Initial open-source release:

- Minimal, text-first VitePress documentation setup with zero external runtime dependencies, built-in local full-text search, dark/light mode, accessible breadcrumbs, and frontmatter metadata display.
- Empty category structure ready for community contributions across Web Security, Network Security, Defensive Security, Malware Analysis, OSINT, Tools, CTF Write-ups, and CVE Breakdowns.
- Contributor templates, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, automated link/frontmatter validator (`scripts/validate-docs.mjs`), and GitHub Actions CI + Pages deployment workflows.
- Dual open licensing: MIT (site code & scripts) and CC-BY-SA-4.0 (documentation content).
