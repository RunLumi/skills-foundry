# Registry schema (v0.1)

registry/skills.json is the canonical list. Each entry has:

- slug: lowercase kebab-case, unique, max 64 characters.
- name: human-readable title.
- description: concise plain-text purpose.
- category: engineering, growth, research, productivity, or design.
- author: attribution string.
- license: SPDX identifier or declared license expression (manual verification required).
- permissions: array of declared capability strings. These are declarations, not runtime enforcement.
- source: {"type":"hosted"} for skills/<slug>/SKILL.md; or {"type":"external","repository":"owner/repo","revision":"40-character lowercase commit SHA","path":"relative/skill/directory"}.
- review: "unreviewed" in v0.1. Other statuses intentionally unsupported until an evidence schema and review workflow exist.

Hosted SKILL.md must have frontmatter with matching name and a one-line description. The v0.1 validator accepts a deliberately restricted plain-text YAML subset, not arbitrary YAML. Hosted skills may contain only SKILL.md in v0.1; no scripts, binary assets or symlinks. This is a registry policy, not a limitation of the Agent Skills standard.

External entries are metadata-only nominations after maintainer review. The catalog constructs links from validated GitHub owner/repository/path components and an immutable commit. It does not fetch or validate upstream contents. Check the upstream revision, license, and permissions manually before inclusion.

Catalog JSON is generated at /skills/catalog.json. It is metadata, not a security certification. The website uses source links pinned to the build commit when GITHUB_SHA is available; local builds link to main.
