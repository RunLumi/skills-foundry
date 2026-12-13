# Registry schema (v0.2)

registry/skills.json is the canonical list. Each entry has:

- slug: lowercase kebab-case, unique, max 64 characters.
- name: human-readable title.
- description: concise plain-text purpose.
- category: engineering, growth, research, productivity, or design.
- author: attribution string.
- license: SPDX identifier or declared license expression (manual verification required).
- permissions: array of declared capability strings. These are declarations, not runtime enforcement.
- source: {"type":"hosted"} for skills/<slug>/SKILL.md; or {"type":"external","repository":"owner/repo","revision":"40-character lowercase commit SHA","path":"relative/skill/directory"}.
- review: always "unreviewed" in the submission metadata. Current review status is derived separately from version-matched evidence records; submitters cannot self-award status.

Hosted SKILL.md must have frontmatter with matching name and a one-line description. The v0.1 validator accepts a deliberately restricted plain-text YAML subset, not arbitrary YAML. Hosted skills may contain only SKILL.md in v0.1; no scripts, binary assets or symlinks. This is a registry policy, not a limitation of the Agent Skills standard.

External entries are metadata-only nominations after maintainer review. The catalog constructs links from validated GitHub owner/repository/path components and an immutable commit. It does not fetch or validate upstream contents. Check the upstream revision, license, and permissions manually before inclusion.

Catalog JSON v2 is generated at /skills/catalog.json, including sourceKey and evidence counts. Hosted sourceKey is SHA-256 of the exact raw SKILL.md bytes; external sourceKey is its pinned GitHub source URL. The website offers an exact hosted text download and uses source links pinned to GITHUB_SHA when available. Local builds link to main. The example installer may resolve a mutable branch and is not proof of installing the exact catalog revision.

registry/collections.json defines editorial collections; registry/benchmarks.json defines public calibration suites; registry/evidence.json stores review and paired trial records. See docs/evaluation.md. No submission metadata is trusted as a review or evaluation.

The generated benchmarks.json includes benchmarkKey, a SHA-256 fingerprint of the suite identity and cases. Recorded evaluations match both its version and its fingerprint.

Hosted metadata uses exact fields (unknown fields are rejected), and the registry description must match the hosted SKILL.md description. The browser studio generates both from one input and validates the same restricted YAML format. Only explicit MIT-licensed hosted contributions are supported by the studio; external entries retain their declared upstream license.

Each editorial collection publishes a manifest.json and, if it includes hosted entries, a deterministic skills.zip. The archive contains MIT license, manifest, instructions and exact hosted SKILL.md bytes; external entries are references only. A manifest is a snapshot, not a signed attestation or auto-installer. The browser verifier compares a local file against a user-supplied SHA-256 without network access; it establishes byte identity, not safety.

Optional editorial discovery metadata in registry/discovery.json supplies bounded search aliases and an example task for known slugs only. It does not establish effectiveness. The catalog adds discovery and manifestUrl fields without removing v2 fields. Individual manifests expose current evidence and exact hosted artifact information; see docs/agent-integration.md. Hosted entries must declare MIT, consistent with collection archive licensing.
