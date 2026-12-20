# Execution plan — release, adoption, evidence

This is the canonical ordered backlog. Strategy assumptions and budget are in strategy.md; progress.md records actual results. Each task needs a responsible owner and observed evidence. Maintainer = authorized repository owner/reviewer; engineering agent = contributor implementing approved scope. No automatic outreach, deployment, changes to other repositories or spending.

## Gate 0 — release the working foundation

Observed state: v0.8 and the preceding strategy have merged into main at 49b0f1ec; main CI passed (49141491703). R2 is satisfied for that baseline. Maintainer review of future revisions, real installation and deployment remain separate gates. The detached v0.9 commit is not included.

| ID | Task | Owner | Acceptance / evidence |
|---|---|---|---|
| R0 | Inspect current PR and exact head; review the diff and latest checks | Maintainer + engineering | Review of workflow permissions, dependency pins, licensing, source/evidence integrity; all required CI checks green for exact head. No pending security blocker. |
| R1 | Resolve branch authorization and review detached v0.9 | Maintainer | Decide whether to apply the detached Doctor/Review commit via an approved PR or defer it. Do not treat it as shipped. The stable v0.8 can launch independently. |
| R2 | Merge approved release and make quickstart accessible from default branch | Maintainer | Main points to approved revision, push CI green, README has a working download/source link and 3-command quickstart; record actual SHA. |
| R3 | Verify a clean-checkout first-use path on Node 22 and another supported version/OS where available | Engineering | New project fixture, scan/init/check, deliberate companion-file edit and detection, no writes outside explicit lock creation. Record wall time and commands; test invalid lock, missing skill, symlink and candidate-controlled lock. A user must understand exit codes. |
| R4 | Deploy static /skills/ and verify served commit | Authorized Cloudflare owner | Existing docs/deployment.md checklist and npm run check:deployment against exact approved commit, correct route/canonical/sitemap/CSP/404/artifact hash; verify real downloads and mobile/keyboard journey. |
| R5 | Record independent release/compatibility limits and open pilot | Maintainer | Public README/website states exact supported roots, versions actually tested, known symlink limitation, not a security guarantee. No claim of universal agent support. |

R0–R3 are sufficient to start a GitHub-only developer pilot; R4 is required before declaring the public website live. If any access is denied, record the blocker in progress.md and stop the affected action. Do not create extra platform features to hide release friction.

## Gate 1 — remove adoption friction (first 7 days after usable release)

| ID | Task | Acceptance / evidence |
|---|---|---|
| D1 | Record actual installer copy/symlink fixtures and reference-validator comparison | At least one named installer version, two real layouts; local sample activation in at least one authorized agent. Source-derived POSIX canonical-alias fixtures passed CI at 00000dc0 (49142393733); reproduce copy/symlink modes using the pinned upstream installer in an authorized disposable project. Reject unsupported cases with actionable instructions. Do not claim agent runtime support from layout tests. Check standard optional fields and multiline YAML against reference validation; separate Lumi policy from spec failures. |
| D2 | Review detached Doctor/Review, test targeted improvements if they solve observed problems | Isolated test cases for missing entrypoint/reference, name mismatch, duplicate aliases, invalid YAML and modified companion files. JSON output deterministic, no skill execution or outbound data. No unsupported parser case called valid/invalid conclusively. |
| D3 | Provide a tested trusted-base CI example | Provide a no-lock direct comparison and reviewed PR workflow starter; execute the trusted checker against two separate checkouts. A candidate that edits its skill, refreshes its own lock and replaces its own checker must still be detected. Exercise the actual catalog and the exact example workflow shell step in temporary checkouts in CI: unchanged summary, advisory changed summary, restored comparison and unavailable scan. Then exercise the copied workflow in one real target repo. Distinguish advisory report from independently protected enforcement. Record exact elapsed time and actual incremental value versus Git diff. |
| D4 | Dogfood on this repo and one authorized foundry repository | Record revision, source type, existing baseline/substitute, exact integration steps and time; demonstrate an intentional test change and rollback, plus any actual incremental finding. Internal use is labeled separately. No repository mutation without explicit permission. |
| D5 | Observe first-use journeys | Recruit 3 relevant independent developers from the first 20 invitations where authorized. Record real screens/commands/failure, whether a useful finding occurred and whether they would keep it. Do not count test fixtures or owner-controlled repos. |
| D6 | Fix highest-frequency actual onboarding problem | Reproduce at least two independent failures (or one critical safety issue), implement smallest change, add regression test and re-run original user journey. Measure before/after. |

Target under five minutes to first actionable report, ten minutes to CI setup. These are targets to measure, not claims. If D1–D3 indicate no incremental value over existing skills tooling, choose a narrower problem, e.g. cross-checkout change review or real skill evaluation, before adding roots or features.

## Gate 2 — external retention (days 8–30)

- Make 20 individually relevant, authorized invitations to maintainers with skill-using repositories. Record denominator, response, attempt, activation, incremental finding and day-7 retention; use public evidence or opt-in feedback.
- Support the first five activations personally. Ask what the existing workflow does and what Lumi adds. A negative or duplicate result is valid evidence.
- Publish two small, real, consented integration examples (one for a repository-local skill from any source and one for safe cross-checkout review). Use exact revision and limitations.
- Add packaging or installer integration only if at least 3 observed onboarding attempts identify it as a blocker; test on clean environments and verify supply-chain provenance. No automatic global installation.
- Improve symlink/copy interoperability only under the safe design and real layout tests described in strategy.md. Do not follow outside-project links.
- Target 5 external activations and 3 retained at day 14; by day 30 target 10 activations, 5 retained and 3 independently reproducible incremental findings. If missed, prioritize the measured bottleneck or change positioning, not catalog growth.

## Gate 3 — skill value evidence (in parallel, bounded)

First pilot: API Contract Review or Test Quality Review, selected only after a real maintainer task is available.

1. Choose three public calibration cases and at least three separate held-out or real sanitized tasks before any model run. Define expected correctness, critical failure conditions, no-skill baseline, comparable existing workflow, model/version/settings and permission boundaries. Keep held-out grading criteria out of task prompts.
2. Run existing offline kit for public cases (3 repeats, 18 sessions) with actual outputs and separate condition-masked grading. Use matched settings; no secrets, production tools or untrusted execution. Explicit authorization required for paid model runs.
3. Conduct a separate held-out evaluation with independently prepared inputs and rubric; capture whether the skill was actually selected or activated in the tested environment. Do not confuse manually injecting the text with proving activation. Include regressions, cost/token/latency and human review burden where measurable.
4. Publish a sanitized draft only after maintainer review. Record model/skill/fixture identities and limits. A public calibration win is not general effectiveness. A single model result is not universal compatibility.
5. Prefer improving or removing a weak skill to adding more. Keep instructions short and progressive; test if simplification preserves or improves outcomes.

Acceptance: at least one complete genuine paired evaluation with actual artifacts, and an actionable decision to keep, change or remove a skill. Only expand a skill catalog based on repeated need or reviewed external contribution.

## Gate 4 — expand only after evidence

Prioritized candidates are not commitments:

| Candidate | Trigger |
|---|---|
| Full standards validation via reference tooling | Multiple real false positives/unknowns from subset parsing or an established validation gap. |
| Better CI reports and annotations | Maintainers cannot act on current output; at least 3 request it. |
| Richer compatibility matrix | Real installer/agent fixtures and independent activation records exist. |
| Token/selection optimization | Measured context or activation issue; matched eval can assess regression. |
| Skill-policy integration | At least 3 retained teams request a concrete recurring policy control not covered by existing tools. |
| Security scanner integration | Clear gap not met by current docs; explicit privacy/permissions and verified upstream licensing. |
| Additional registry/marketplace features | Real contributor/discovery friction with repeated evidence. |

Deferred: proprietary installer, automatic skill execution, remote monitoring, runtime, paid marketplace, bulk crawling, global scanning, universal compatibility badges, leaderboards from public-only cases, synthetic installs or stars.

## Weekly operating cadence

Provisional 8 hours/week: 4h solve observed developer problem, 2.5h user sessions/outreach, 1.5h evidence/tests. No paid resources without approval. Monday choose one measurable bottleneck and acceptance test; by week end show an actual user's result, failing regression fixed, release, or a documented blocker. Keep progress.md current. If no new evidence, do not manufacture a new version.

Next observable action: verify exact-head CI for the single-source instructions and Markdown review report, review/merge PR #4, then run the first authorized target-repository onboarding journey. Do not start another feature iteration before that observed test unless a safety or release blocker is reproduced. Use a real installer layout and a real review, not another speculative version. See progress.md for exact current status.
