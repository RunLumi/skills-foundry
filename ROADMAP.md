# Roadmap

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
- [ ] Confirm v0.8 CI, maintainer review, and pilot SkillGuard in real independent repositories. Do not claim agent loading coverage or security certification.
- [ ] Deploy and measure repeat use of check in CI; do not expand speculative features without feedback.

## Phase 1 — Real feedback

- Recruit 10 independent contributors and interview 10 actual skill users.
- Publish 20 useful skills only if each has a defined problem and usage example.
- Add contributor attribution, public review notes, reporting, and version-specific provenance.
- Measure external installs where an installer provides observable counts; otherwise report outbound install intent separately. Never equate pageviews with installs.
- 30-day experiment: 10 independent contributors, 100 genuine installation intents or verifiable installs, and repeat usage. Reassess if distribution is weak.

## Phase 2 — Evidence

- Pilot five task-specific benchmark suites using synthetic fixtures and matched no-skill controls.
- Build isolated evaluation runners only after security review; publish methodology, results, model/version, cost, failure cases and commit.
- Add evidence pages and comparisons only when sufficient data exists.

## Phase 3 — Scale if justified

- GitHub sign-in/browser editor only after issue/PR submission friction is measured.
- Search improvements, collections, localization, API, and community governance as demand warrants.
- Do not build an agent runtime, marketplace, or monetization layer before validating adoption.
