# Roadmap

## Active priority — release and prove the wedge

Read [strategy](docs/strategy.md), [execution plan](docs/execution-plan.md) and [progress](docs/progress.md) before starting work. Historical milestones below describe implementation, not production release or adoption.

- [x] v0.8 and strategy merged into main at 49b0f1ec; main CI passed (49141491703).
- [ ] Review exact-head CI and maintainer approval for subsequent changes.
- [ ] R3/D1: real installer copy/symlink and harmless agent activation tests; document unsupported layouts accurately.
- [ ] R4: authorized /skills/ deployment and exact revision verification.
- [x] Proposed no-lock two-checkout diff, GitHub Actions starter, and actual-catalog temporary-checkout integration test implemented.
- [x] Initial PR #4 no-lock onboarding CI passed (78e63ae8; run 49142044930).
- [x] Narrow canonical-alias support and v1/v2 lock regression tests proposed on the same PR, based on upstream installer source.
- [x] Restricted alias revision passed CI at 00000dc0 (49142393733).
- [x] Single-source AGENTS/CLAUDE instructions, Markdown comparison, job summary and actual starter shell-step regression tests proposed.
- [ ] Verify exact-head CI and review/merge; exercise copied workflow in a real authorized target repo and record incremental value.
- [ ] D5/D6: observe external onboarding and fix highest-impact measured friction.
- [ ] Gate 2: 5 external activations / 3 retained at day 14; 10 / 5 and 3 incremental findings at day 30.
- [ ] Gate 3: complete genuine paired evaluation and separate held-out follow-up.

Do not begin new platform expansion before the release and feedback gates. Treat targets as hypotheses. No access, no execution; record the blocker.

## Phase 0 — Registry foundation

- [x] GitHub-native hosted and external entry format
- [x] Starter skills with honest unreviewed status
- [x] Static catalog, search and category filters, individual skill pages, submission links, sitemap
- [x] Validation code, unit tests, CI and deployment configuration
- [ ] Confirm CI green and perform browser accessibility/mobile QA
- [ ] Verify repository branch protection, maintainer permissions, and private vulnerability reporting
- [ ] Deploy /skills/ and coordinate root sitemap index, exact-path redirects and route ownership with RunLumi website
- [ ] Validate installation of one selected skill in each supported agent before claiming compatibility

## Registry v0.2 — Evidence and discovery

- [x] Curated collections, category pages, shareable filters and exact hosted downloads.
- [x] Browser-only shared-format validator and nomination helper.
- [x] Source identities, version-matched review records, paired-trial schema and evidence pages.
- [x] Five public calibration benchmark suites, 15 test cases; no recorded model runs yet.
- [x] Generated-site link, canonical and source-hash regression tests added.
- [x] v0.2 GitHub CI passed at 6712e6cd (run 49137823544: validate, test, build).
- [ ] Browser QA, production deployment, and independent contributor usability.
- [ ] Obtain actual review/evaluation evidence before claiming effectiveness or compatibility.

## Registry v0.3 — Contributor and evaluation workbench

- [x] Local skill creation studio generates matching SKILL.md and registry entry, with explicit license confirmation.
- [x] Version-matched public evaluation packets and manual paired-evidence recorder (no execution or uploads).
- [x] Strict hosted metadata validation; description must match source; reject ambiguous YAML scalars.
- [x] Unit and generated-site tests for submission/evidence drafts and packet provenance.
- [x] v0.3 GitHub CI passed at 7e86c876 (run 49138339602).
- [ ] Publish live only after deployment validation.
- [ ] Recruit actual evaluators and contributors. Record genuine results separately from public fixtures and unit tests.

## Registry v0.4 — Portable skills and launch quality

- [x] Deterministic collection ZIPs and manifests, exact hosted source bytes, explicit external references and license.
- [x] Local file fingerprint verification and descriptive side-by-side comparison; no efficacy rankings.
- [x] Browser smoke suite configured for core interactions, downloads, CSP, mobile/desktop overflow and no external requests.
- [x] Launch checklist and seven-day contributor experiment documented.
- [x] v0.4 validation, unit/build and Playwright browser CI passed (be09d2be, run 49138623253).
- [ ] Human visual/assistive-technology QA, live deployment and external feedback.

## Registry v0.5 — Agent-native discovery and launch verification

- [x] Ranked task-intent search, evidence filters, keyboard shortcut and example tasks.
- [x] Per-skill JSON manifests, exact artifact metadata and agent integration guide.
- [x] Read-only deployment verification with expected commit SHA, status/media-type/canonical/CSP checks and artifact hashes.
- [x] Feedback issue template, hosted license consistency and expanded automated tests.
- [x] v0.5 GitHub CI passed at bb59aa01 (run 49138944869).
- [ ] Authorized production deployment and real contributor journeys.
- [ ] Avoid further speculative platform expansion until external use and evidence are collected.

## Registry v0.6 — Useful starter catalog

- [x] Strengthened all five original skills with explicit inputs, method, deliverable and example.
- [x] Added five distinct workflow skills, search examples and five total curated collections.
- [x] Ten public calibration suites, 30 cases. No model effectiveness claims or independent reviews.
- [x] Direct evaluation entry points and content/search regression tests.
- [x] v0.6 validation and Playwright browser CI passed (c806056d; run 49139277754).
- [ ] Maintainer review before merge.
- [ ] Deploy and use real contributor feedback before expanding further.

## Registry v0.7 — Reproducible evidence contribution

- [x] Offline repeated-pair preparation, randomized condition/order and exact source fingerprints.
- [x] Condition-masked grading packet, complete grades, audit fingerprint and validated local evidence draft.
- [x] Local-only transcripts, stale/tampered-input regression tests, no model calls or publication.
- [x] v0.7 validation and browser CI passed (80a2522b, run 49140040163).
- [ ] Authorized merge/deploy and independent evaluation.
- [ ] Do not expand catalog or runtime infrastructure before external adoption and evidence.

## Registry v0.8 — SkillGuard developer workflow

- [x] Standalone, zero-dependency offline inventory, lock and drift detection for common project-level skill folders and all companion files.
- [x] Trusted baseline mode, structured diff, fail-closed path and size validation, local-only behavior.
- [x] Download page and artifact SHA-256 manifest, CI integration guide, regression and CLI tests.
- [x] v0.8 exact-head validation and browser CI passed (5c1b7a28; run 49140423635).
- [ ] Maintainer review, merge, and independent pilots. Do not claim agent loading coverage or security certification.
- [ ] Deploy and measure repeat use of check in CI; do not expand speculative features without feedback.

## Proposed v0.9 — Doctor and review

- Detached commit 93c6a414 exists but was not authorized onto the PR branch; no CI result. Review separately against observed user need. Do not advertise as released.

## Deferred phases — conditional on evidence

The active gate sequence in docs/execution-plan.md supersedes earlier catalog-count goals. Potential improvements include reference-validator integration, safe interoperability, review reporting, compatibility fixtures, real evaluation evidence and distribution packaging. Require observed friction and an acceptance test.

Runtime, automatic skill execution, marketplace, paid services, global scanning and bulk catalog expansion remain deferred. No broad claims from public calibration cases. Stop, integrate a better existing tool or narrow the wedge if retention and incremental-value tests fail.
