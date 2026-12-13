# Contribute to Lumi Skills

Anyone may submit. Publication is moderated.

## New hosted skill

1. Optionally use the browser studio at /skills/create/ to generate a matching SKILL.md and registry entry locally. Confirm redistribution rights under MIT for hosted contributions. Fork this repository and create skills/<slug>/SKILL.md following the Agent Skills specification.
2. Add a registry/skills.json entry (see docs/registry.md). Use a unique slug, clear description, author, license, category, and declared capabilities.
3. Include realistic examples and limitations. Only bundle code, assets and references you are authorized to redistribute. For this MVP, hosted skills are instruction-only; executable scripts and binary assets need a separate maintainer review before support is enabled.
4. Optionally use the local browser validator at /skills/lint/. Run npm run validate, npm test, and npm run build.
5. Open a pull request. Explain the task, what is different from existing skills, requested permissions, provenance, and any evaluation evidence.

## Nominate an existing skill

Use the GitHub issue form. Provide the canonical public GitHub URL, exact commit SHA, skill directory, author, license, and purpose. We link to the original; we do not automatically copy or execute it. A nomination is not an endorsement. Maintainers may add it as an external registry entry after checking it.

## Review

Review format, source provenance, redistribution rights, permissions, prompt-injection risks, unexpected tool use, outbound data, destructive actions, and usefulness. Only maintainers may merge and publish. A format check is not a security audit. Keep submission review state unreviewed. Maintainers may add a separate source-matched evidence record after substantive review; see docs/evaluation.md.

## Conduct

Be respectful. Do not submit malware, spam, misleading claims, private information, credentials, or copyrighted material without permission. Report vulnerabilities privately using GitHub's private vulnerability reporting if enabled; otherwise contact the maintainers privately.
