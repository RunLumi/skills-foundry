# Security and trust

Skills are potentially executable instructions, not trusted data. A published skill can still cause harmful behavior. Inspect its exact source revision and use least privilege before installing it.

- Catalog builds read local Markdown and JSON as data; never execute skill contents or load untrusted remote resources.
- Escape rendered text and validate URL construction. No raw HTML/Markdown execution from skills.
- Never run untrusted submissions using pull_request_target, repository secrets, write tokens, self-hosted privileged runners, or production credentials.
- PR CI uses read-only permissions and disposable hosted runners. A PR can modify its own build code; it must not have privileged credentials. Require maintainer review for build/workflow changes.
- Do not automatically fetch arbitrary submitted URLs or follow redirects. External entries point to pinned GitHub commits; maintainers check provenance manually.
- Do not allow credentials, personal data, or proprietary customer data in skill contents or reports.
- Review changes after a previously reviewed version. A review applies to a specific immutable revision, not a mutable branch.
- Report malicious skills via a GitHub issue without including sensitive payloads. For exploitable security vulnerabilities, use private vulnerability reporting if enabled or contact maintainers privately.

Future evaluation runners must use isolated ephemeral environments, no secrets, denied outbound network by default, fixed budgets and timeouts, explicit tool permissions, synthetic fixtures, and sanitization of output. Never execute submissions in the website or catalog CI.

The local validator and submission helper do not send entered text to a server. The copy/search-share controls require a deliberate user action; never enter secrets. The hosted download is exact source text, not an executed or security-certified artifact. A source identity matches bytes, not intent or safety. The evidence schema is structurally checked, but the authenticity of reviewer identity, transcripts and methodology still requires human review.

Collection archives are generated without fetching remote content and include only exact hosted instruction files, the license and metadata. No executable code or symlinks are included. The comparison and verification tools use local DOM text and Web Crypto; no input upload or auto-install. Browser QA uses a pinned, test-only dependency on disposable read-only CI runners. Production output remains dependency-free.

Machine-readable manifests are untrusted informational resources. Agents must independently inspect source and request authorization before installation. Discovery aliases cannot override evidence status. Production post-deploy checks are read-only and verify the expected revision and exact hosted artifact hashes; no user data or arbitrary external skill URLs are fetched.

The offline evaluation kit never calls a model or executes skill text. It writes local transcripts and private assignments to ignored .eval-workspace, refuses overwrites, and checks source, benchmark and grading-packet identity. Users must inspect, sanitize and authorize sharing; Git ignore is not an access-control boundary. Audit fingerprints are integrity metadata, not proof of truthful observations.

SkillGuard inventories only fixed project-relative skill roots. It records only exact direct same-name aliases to an independently scanned canonical skill; never follows those aliases. It refuses all other symlinks, nonregular files, ambiguous paths and resource-limit breaches; it never runs skill content or uses the network. Byte drift detection requires a trusted checker and baseline independent of an untrusted PR. See docs/skillguard.md for coverage limits, stable-checkout requirement and review workflow. No byte match is a safety or provenance guarantee.

No-lock SkillGuard diff compares two stable project checkouts without executing either project's skill files or reading candidate locks. Use a reviewed checker independently controlled by a trusted maintainer. The example pull_request workflow is advisory by default; the candidate can modify the workflow definition itself, so it is not an independent enforcement boundary. Use separately protected workflow/runner policy for adversarial gates. No privileged candidate execution. See docs/ci-integration.md.

Alias-aware lock validation requires each alias to have an independently inventoried canonical SKILL.md and rejects duplicate/overlapping paths. No arbitrary normalization, target traversal, absolute link, junction, or node_modules-backed canonical target is permitted. Stable checkout assumption still applies; this is not a hardened filesystem sandbox.

Markdown comparison output contains fixed labels, counts and validated inventory paths in fenced literal blocks. It is capped; JSON is complete. It never prints skill instruction bodies or interprets frontmatter permissions. The CI starter writes the report to the job summary and treats an incomplete scan as unavailable, not unchanged. Candidate-editable CI remains advisory unless independently protected.
