# Security Policy

## Reporting Issues

Please report security issues privately rather than opening a public issue if your report involves:

1. A vulnerability in this documentation site's build scripts, theme, dependencies, or deployment workflow.
2. Accidentally committed credentials, private data, live malicious payloads, or unpatched third-party vulnerability details inside repository content.

### How to Report

- Use GitHub **Private Vulnerability Reporting** (Security Advisories) on the repository, or contact the repository maintainers directly.
- Include the affected file path or commit, steps to reproduce (if applicable), and suggested remediation.

## Dependency Notes

- Production builds output purely static HTML, CSS, and JavaScript (`npm audit --omit=dev` reports zero runtime dependencies/vulnerabilities).
- Keep the local `npm run docs:dev` preview server bound to `localhost` and do not expose it to untrusted networks.
