# Launch gate and distribution experiment

## Engineering gate

1. Merge only after maintainer review and green validation, unit, site and browser checks. Check workflow changes and the pinned test-only browser package. No deployment credentials in PR CI.
2. Review the home, catalog, collection, skill, comparison, verifier, creator and evaluation pages with human eyes on mobile and desktop. Test keyboard-only navigation and a screen reader; smoke tests do not certify WCAG compliance.
3. Confirm the /skills route ownership, deploy approved revision with GITHUB_SHA set, inspect exact path redirect, content types, CSP, canonical URLs, sitemap and 404 behavior. Verify a skill download and archive manifest against SHA-256 after deployment. Confirm no alternate deployment host is indexed.
4. Verify branch protection, issue submission and private reporting, and a real installation workflow in at least one agent using a harmless local example. Record the agent/version and source identity, without declaring universal compatibility.

## First seven days

- Day 1: deploy and manually exercise one complete discover → inspect → download journey and one create → draft PR journey. Fix the first usability blocker.
- Days 2–3: invite 10 external maintainers/developers with relevant real workflows to try one skill or nominate their own. Do not spam communities or claim benchmark results.
- Days 4–5: ask independent participants to run matched public benchmark cases and provide sanitized evidence; record failures, including negative results.
- Days 6–7: ship fixes addressing observed friction, publish a factual changelog, and review adoption evidence.

## Measurement

Primary: unique external contributors who submit a usable skill, review or evaluation. Track verified installs only when a reliable installer supplies them; download or copy clicks are intent, not installs. Use aggregate, privacy-preserving traffic measurements if available. Do not introduce fingerprinting, account requirements or tracking of entered skill content. Target at least 3 external substantive contributions and 5 observed first-use journeys in the first week after launch. These are hypotheses, not forecasts.

Stop expanding catalog features if external users cannot complete the first-use journey or no one contributes after 20 targeted invitations; interview those users and fix the bottleneck. A public benchmark definition is not measured evidence. No automatic skill execution or paid infrastructure until demonstrated demand and sandbox safety justify it.

For the first evidence pilot, use docs/offline-evaluation.md: one skill, three public cases, three repeats (18 independent model sessions), and a separate grader. Collect genuine outputs including failures before proposing effectiveness claims. The kit performs no model calls and cannot substitute for external feedback.

## SkillGuard pilot

Invite 5 developers with existing project skills from any source. Ask them to run scan, inspect and commit a baseline, then introduce a harmless intentional skill or companion-file change and observe the CI failure. Measure successful first-use journeys, time to integrate, unexpected paths or false positives, and whether they keep the check enabled after a week. Target 3 retained independent repository integrations before adding more roots or a package distribution channel. Do not count downloads as adoption. Avoid sending outreach without the owner's approval.
