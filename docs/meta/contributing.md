---
title: Contributing Guide
description: How to submit new notes, fix inaccuracies, and review pull requests on OpenSec Docs.
type: Guide
difficulty: Beginner
updated: 2027-01-01
tags:
  - contributing
  - open-source
  - pull-requests
---

# Contributing Guide

OpenSec Docs is community-maintained in plain Markdown. Every edit — from fixing a single broken command flag to authoring a full defensive cheat sheet — happens through Git pull requests.

For the full repository policy (including the Code of Conduct and security reporting instructions), see `CONTRIBUTING.md` in the root of the repository.

## Quick Start (Local Preview)

Requirements: Node.js 18+ and `npm`.

```bash
# 1. Fork the repository on GitHub, then clone your fork
git clone https://github.com/<your-username>/opensec-docs.git
cd opensec-docs

# 2. Install dependencies
npm install

# 3. Start the local live-reload documentation server
npm run docs:dev
```

## Contribution Workflow

1. **Create a topic branch** from `main` (e.g., `docs/add-ssrf-cheatsheet` or `fix/nmap-udp-flag`).
2. **Create or edit Markdown files** under `docs/<category>/`. Start new articles from the [Article Template](/templates/article-template).
3. **Update the sidebar tree** by adding your page link to `docs/.vitepress/sidebar.json` (and optionally the category's `index.md` table).
4. **Follow ethics & formatting standards** documented in [Ethics & Legal Scope](/getting-started/ethics-and-scope) and [Style Guide & Frontmatter](/meta/style-guide).
5. **Run checks before opening your PR:**

```bash
npm run check
```

This runs both `scripts/validate-docs.mjs` (frontmatter, placeholder/sidebar sync, and local link checks) and a full production `vitepress build` with strict dead-link checking enabled.

6. **Open a pull request** summarizing what changed, sources verified, and confirming licensing consent (MIT for code/scripts, CC-BY-SA-4.0 for documentation text).

## Editing Directly in the Browser

For small typo fixes or updated reference links, click **Edit this page on GitHub** at the bottom of any article to propose a change without installing anything locally.

## What Makes a Great Pull Request

- Focused on one topic or fix per PR.
- Technically accurate and verified against official documentation or an isolated lab.
- Paired with concrete detection or remediation advice.
- Free of marketing fluff, real target IPs, credentials, or weaponized exploit code.
