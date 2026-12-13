# Execution state and decision log

Last checked 2026-12-14 from GitHub. Update only from observed evidence.

| Item | State | Evidence / next action |
|---|---|---|
| Default branch | v0.8 + strategy merged; main CI passed | https://github.com/RunLumi/skills-foundry/commit/49b0f1ec3d9dac671b9069bda14f25e975018ed7 ; https://github.com/RunLumi/skills-foundry/actions/runs/49141491703 |
| v0.9 Doctor/Review | Detached, not in main; previously declined branch update; no CI | https://github.com/RunLumi/skills-foundry/commit/93c6a414228317477118942453abf084c29b0163 ; leave separate for explicit review. |
| No-lock onboarding | Initial PR #4 implementation passed CI; alias interoperability revision proposed, new exact-head CI pending | https://github.com/RunLumi/skills-foundry/actions/runs/49142044930 ; tools/skillguard.mjs diff, examples/github-actions/skill-review.yml, test/skillguard-onboarding.test.mjs. |
| Public website | Deployment not verified | Authorized Cloudflare owner to verify route and actual revision. Inaccessibility of a retrieval tool is not proof the site is down. |
| Installer interoperability | Source-derived POSIX alias topology supported in proposed revision; real installer and agent execution unverified | docs/installer-compatibility.md; test/skillguard-aliases.test.mjs. |
| Actual agent installation | Unverified | Reproduce a harmless real install/activation and record versions/layout. |
| Skill efficacy | Public cases exist; no verified independent model results | Run a genuine paired evaluation and held-out follow-up. |
| External adoption | No verified activation or retention records available | Observe real target repository and independent first-use journeys. |

## This iteration

- Prior strategy correctly prioritized release and real feedback; main is no longer at v0.1.
- Reduce adoption cost: two-checkout comparison requires no lockfile. The existing trusted lock workflow is still available.
- Added an advisory GitHub Actions starter and real-catalog temporary-checkout integration test with a candidate-controlled lock and checker, plus copy-layout failure guidance.
- Tests are implementation evidence, not actual external adoption. The example has not yet run in a target repository. No claim that candidate-editable workflow definitions enforce an independent security boundary.
- The previous detached v0.9 code remains separate; this proposal starts from merged main and does not apply it.

## Active next action

1. Verify exact-head CI and maintainer review of the proposed no-lock and narrow alias-support revision.
2. With explicit authorization, select one existing skill-using repository and try the copy-ready workflow. Record real elapsed time, existing alternative, incremental finding (or none), unsupported layout and removal cost. Do not count the internal fixture as a pilot.
3. Prioritize safe installer interoperability and actual agent activation if the real setup fails. Do not add features merely to increase scope.
4. Verify production deployment, then run independent invitations and retention/evaluation gates from strategy.md.

Provisional limits remain 8 hours/week and US$50/month, not authorization to spend. No external outreach, other repository mutation, deployment, model calls or independent results claimed.

## Log template

Date | task ID | owner | approved scope | source revision | commands/evidence link | observed result | limitations | next action/blocker.

## Interoperability decision (2026-12-14)

Inspected vercel-labs/skills v1.10.1 source (71e158fd4abf3aa2f1c9d51d06e83d74a1cfa862): POSIX installer aliases are relative, Windows junctions absolute. Added bounded direct canonical alias recording without traversal and v1/v2 lock tests; no actual upstream install was run. Existing copy mode remains compatible. Unsupported aliases remain errors. No changes to other repositories, production deployment or outreach. Current task is to verify this revision and run a real user pilot, not invent adoption evidence.
