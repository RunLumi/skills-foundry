# Lumi Skills

**Discover AI skills you can actually trust.**

A community-driven, GitHub-backed catalog of reusable Agent Skills. Browse at the intended public URL: https://runlumi.app/skills/ (deployment pending).

## What is here

- A searchable, static catalog with individual, canonical skill pages.
- Open submissions: contribute a new skill via a PR or nominate an existing GitHub skill via an issue.
- Agent Skills-compatible folders. No proprietary installer or runtime.
- Explicit provenance, declared permissions, and honest review status. No invented ratings or benchmarks.
- A dependency-free build, tests, and Cloudflare Workers static-assets deployment configuration.

## Quick start

Requires Node.js 22 or later.

```sh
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

See [ROADMAP.md](ROADMAP.md) and [docs/evaluation.md](docs/evaluation.md). Our goal is useful, reproducible capabilities, not catalog size. No private customer data, secrets, or real production credentials in submissions or evaluations.

## License

Repository code and first-party skills: MIT. External skills retain their own licenses.
