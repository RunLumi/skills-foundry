# Execution state and decision log

Last verified 2026-12-14 from GitHub. Update from observed evidence after every material release or pilot, not merely when new code is written.

## Current state

| Item | Verified state | Evidence / next action |
|---|---|---|
| Default branch | Foundation v0.1 | https://github.com/RunLumi/skills-foundry/commit/bfc1042c66a2a7a1b3bd614ff47d100879f9c8cc |
| PR #1 | v0.8 head, not merged at inspection | https://github.com/RunLumi/skills-foundry/pull/1 ; head 5c1b7a285e3f2f7665f63636e1b5044151d5bf70 |
| v0.8 validation/browser CI | Passed | https://github.com/RunLumi/skills-foundry/actions/runs/49140423635 |
| v0.9 Doctor/Review | Detached commit exists; previous ref update authorization declined. Not attached to PR, not verified in CI. | https://github.com/RunLumi/skills-foundry/commit/93c6a414228317477118942453abf084c29b0163 ; maintainer decide whether to review/apply separately. |
| Website | Deployment not verified | Authorized Cloudflare owner to deploy approved revision and run read-only checks. |
| Agent installation | Actual cross-agent runtime compatibility unverified | Reproduce a harmless real install/activation; record version and layout. |
| Skill efficacy | Calibration suites and tooling exist; no actual independent results verified | One genuine paired pilot with held-out follow-up. |
| External adoption | No verified activation or retention records available | Start opt-in pilot after usable release. |

## Decisions made

- Focus on independent skill quality assurance and workflow value, not a competing installer or a catalog size race. Existing skills CLI already has lock and update features; established security scanners exist.
- Current symlink refusal is a known practical adoption constraint; maintain fail-closed behavior while investigating safe interoperability.
- Release current green baseline before speculative development. Keep detached, previously unapproved v0.9 separate pending review.
- Adopt provisional solo-maintainer time/cost limits and evidence-based targets in strategy.md. They require owner review and do not authorize spending or external actions.

## Active next action

R0–R2 in execution-plan.md: maintainer reviews and releases approved PR #1, with green checks. Then R3/D1: run a real supported installer layout and complete the first independent first-use test. No claim of deployment until R4 passes. Do not count documentation or unit tests as external adoption.

## Log template

Date | task ID | responsible owner | approved scope | source revision | commands / evidence link | observed result | known limitations | next action / blocker.

No actual outreach, external repository modifications, model calls or deployment are implied by these documents.
