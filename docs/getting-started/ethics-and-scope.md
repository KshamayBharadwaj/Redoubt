---
title: Ethics & Legal Scope
description: Authorized testing boundaries, placeholder conventions, and responsible disclosure expectations for OpenSec Docs.
type: Policy
difficulty: Beginner
updated: 2027-01-01
tags:
  - ethics
  - legal
  - scope
---

# Ethics & Legal Scope

Security knowledge is dual-use. OpenSec Docs exists strictly to support education, defensive engineering, incident response, and **explicitly authorized** security assessments.

::: warning Authorized Testing Only
Never run scanning, enumeration, or exploitation techniques against systems, networks, or accounts you do not own or lack written permission to test. Unauthorized access is illegal in most jurisdictions.
:::

## Acceptable Environments

Use the practical commands and examples on this site only in:

- Systems and applications you personally own in isolated local networks.
- Corporate or academic environments where you hold explicit written authorization and a defined rules-of-engagement document.
- Purpose-built training labs and Capture The Flag (CTF) platforms.
- Public bug bounty programs strictly within their published scope and rate limits.

## Rules for Documentation & Examples

To keep this repository safe and legal for everyone to host, read, and mirror, contributors must follow these rules:

1. **Use reserved placeholder targets:** Always use RFC 2606 domains (`example.com`, `example.org`, `app.example.internal`) and RFC 5737 / private documentation IP ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `10.10.10.0/24`).
2. **No weaponized malware or live exploit kits:** Document concepts, triage indicators, and defensive signatures — do not commit live malware binaries, dropper payloads, or turnkey exploit scripts targeting third-party systems.
3. **No leaked credentials or personal data:** Redact real tokens, session cookies, API keys, IP addresses from active engagements, and personally identifiable information (PII).
4. **Always pair offense with defense:** Every article describing a vulnerability or offensive technique must explain how to detect and remediate it.
5. **Respect responsible disclosure:** Do not publish zero-day details or active, unpatched vulnerabilities without coordinated disclosure and vendor remediation.

## Coordinated Vulnerability Disclosure

If you discover a vulnerability in real-world software:

1. Stop testing immediately once you confirm the issue exists — do not access, modify, or exfiltrate user data.
2. Locate the vendor's `security.txt` (`/.well-known/security.txt`), `SECURITY.md`, or bug bounty portal.
3. Send a clear, reproducible report containing affected versions, minimal proof-of-concept steps, impact assessment, and suggested remediation.
4. Agree on a disclosure timeline before publishing any write-up.

If you spot content in this repository that violates these guidelines, follow the reporting process described in `SECURITY.md` in the project repository.
