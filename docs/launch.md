# Launch and first-use gate

The canonical execution plan is [execution-plan.md](execution-plan.md); [measurement.md](measurement.md) defines the pilot and retention metrics. Do not use launch as an excuse to add features. The existing green baseline can be reviewed and released independently of unverified proposed changes.

## Engineering gate

1. Maintainer reviews exact PR head, workflow permissions and pinned dependencies, then merges only with green validation, tests, build and browser checks.
2. Verify clean checkout, standalone CLI download/source, copy or documented unsupported symlink layout, scan/init/check, changed companion file detection and trusted-base comparison. Record exact versions and limitations. Test actual harmless skill activation before claiming compatibility.
3. Review primary pages with human eyes on mobile and desktop; check keyboard and screen reader. Automated browser tests are not a WCAG certification.
4. Authorized Cloudflare owner confirms /skills/ route ownership, deploys approved revision with GITHUB_SHA, runs docs/deployment.md read-only verification, verifies asset hashes, exact path, CSP, canonical/sitemap/404 and no alternate indexed hostname. GitHub-only pilots can start before website deployment; do not call the website live until verified.
5. Verify branch protection, issue submission and private reporting. Do not expose deployment credentials to PR CI.

## First seven days after usable release

- Day 1: authorized self-dogfood, one complete real developer workflow and one harmless deliberate drift test. Fix the first blocker.
- Days 2–3: observe one authorized foundry repo integration, and invite relevant independent maintainers with permission. Record actual substitute, time and finding; internal usage is separate.
- Days 4–5: observe external first-use journeys and reproduce any issues. Run a genuine paired evaluation if a suitable task, evaluator and model authorization are available.
- Days 6–7: release targeted fixes, publish factual case study only with participant permission, check early retention and update progress.

Day-14 and day-30 targets and stop conditions: see strategy.md. Do not start the adoption clock while release access is blocked. Never equate download, star or test result with a retained independent repository. No automatic execution or paid infrastructure.
