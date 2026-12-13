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
- [ ] Confirm v0.2 CI and browser QA; verify deployment and contributor usability.
- [ ] Obtain actual review/evaluation evidence before claiming effectiveness or compatibility.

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
