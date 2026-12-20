# Lumi Skills

**The open quality toolchain for AI-agent skills.**

Find useful skills, diagnose existing installations, review changes, and collect reproducible evidence. Use Lumi with skills from any source, without changing your existing installer.

A community-driven, GitHub-backed catalog of reusable Agent Skills. Browse at the intended public URL: https://runlumi.app/skills/ (deployment pending).

## Start with an existing skill-using repository

**Review a skill change without changing your installer or creating a lockfile:**

```sh
node tools/skillguard.mjs diff --against ../trusted-base --project ../candidate --markdown
```

Use the reviewed checker from a trusted checkout. It compares all inventoried skill files across six supported project roots; exit 1 means a difference, not a security finding. The Markdown summary separates changed instructions, supporting files and aliases, with complete counts and a bounded path list. Use `--json` for full details. See the [GitHub Actions starter](examples/github-actions/skill-review.yml) and [CI integration guide](docs/ci-integration.md) for first-use steps, JSON output and explicit trust limits.

**For a persistent reviewed lockfile:**

Inspect the standalone [SkillGuard CLI](tools/skillguard.mjs), copy it outside your project's scanned skill roots, and run:

```sh
node tools/skillguard.mjs scan
node tools/skillguard.mjs init
node tools/skillguard.mjs check
```

Requires Node 22+. Review source and baseline before trusting it. Current CLI covers six project-relative roots, including a restricted project-local canonical alias layout; other symlinks are refused (see [installer compatibility](docs/installer-compatibility.md)); it is not a sandbox, runtime compatibility test or security certification. For a trusted-base CI workflow and known limits, read [SkillGuard](docs/skillguard.md). Existing installers and security scanners remain complementary. No account or registry dependency.

## What is here

- **SkillGuard:** standalone offline CLI to inventory project agent skills, lock exact file bytes and detect drift in CI (any skill source).
- A searchable, static catalog with shareable filters, category pages, curated collections and canonical skill pages.
- Open submissions: contribute a new skill via a PR or nominate an existing GitHub skill via an issue.
- Agent Skills-compatible folders. No proprietary installer or runtime.
- Exact source identities, downloadable hosted skill files, declared permissions, and version-specific review/evaluation records.
- Local SKILL.md validator, skill creation studio, nomination helper and manual paired-evaluation recorder: no accounts, no uploads.
- Downloadable, version-matched evaluation task packets and reviewable evidence drafts.
- Offline repeated-pair evaluation kit with condition-masked grading, audit fingerprints and schema-valid draft exports.
- Ten task-oriented first-party starter skills, ten public calibration benchmark suites (30 cases), paired trial schema and evidence pages. No measured effectiveness claims yet.
- Five curated workflow collections. See [starter catalog](docs/starter-catalog.md) for scope and how to contribute evidence.
- Ranked task-intent search, evidence filters, individual machine-readable skill manifests, benchmark definitions and llms.txt for human and agent discovery.
- Read-only deployment smoke checker and explicit agent integration guide.
- Portable collection ZIPs and manifests with exact hosted bytes, local SHA-256 file verification, and side-by-side skill comparison.
- A dependency-free production build, Node tests, optional Playwright browser checks, and Cloudflare Workers static-assets deployment configuration.

## Quick start

Requires Node.js 22 or later.

```sh
npm run validate
npm test
npm run build
npm run preview
```

Open http://localhost:4173/skills/. Build output is in dist/. Install a bundled skill using a compatible Agent Skills installer, after inspecting its source:

```sh
npx skills add RunLumi/skills-foundry --skill api-contract-review
```

Installation command is an example; check your installer and agent's documentation. Installation does not establish safety.

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [docs/registry.md](docs/registry.md).
Use the [submission form](https://github.com/RunLumi/skills-foundry/issues/new/choose) or open a PR.

The initial first-party skills are starter content, not benchmarked or security-certified. Third-party entries remain at their upstream repositories and require a pinned revision, license declaration, and maintainer review.

## Roadmap

See [strategy](docs/strategy.md), [execution plan](docs/execution-plan.md), [measurement](docs/measurement.md), [current progress](docs/progress.md), [ROADMAP.md](ROADMAP.md) and [docs/evaluation.md](docs/evaluation.md). The first goal is retained independent repository use, not a larger catalog. Our goal is useful, reproducible capabilities, not catalog size. No private customer data, secrets, or real production credentials in submissions or evaluations.

## License

Repository code and first-party skills: MIT. External skills retain their own licenses.

## Browser QA

Run `npm install --no-save --ignore-scripts --package-lock=false playwright@1.65.0`, `npx playwright install chromium`, then `node scripts/browser-check.mjs`. GitHub CI runs the same smoke checks with Chromium dependencies installed. The driver is test-only; the site has no runtime dependency. See [launch checklist](docs/launch.md).

## Agent integration and launch

See [Agent integration](docs/agent-integration.md) and [deployment](docs/deployment.md). After authorized deployment, run `npm run check:deployment -- https://runlumi.app/skills/ <full-commit-sha>` to verify the actual served release and hosted bytes.

## Contribute real evidence

See [offline evaluation kit](docs/offline-evaluation.md). Run `npm run eval:kit -- list` to choose a public suite. The kit prepares experiments but never executes models or fabricates results.

## Protect skills in any repository

Inspect and copy [tools/skillguard.mjs](tools/skillguard.mjs) outside the project's skill roots. Run `node tools/skillguard.mjs scan`, `node tools/skillguard.mjs init`, and `node tools/skillguard.mjs check` from the project root. See [SkillGuard](docs/skillguard.md) for scope, trusted-base CI integration and intentional updates. This is integrity checking, not a security verdict.
