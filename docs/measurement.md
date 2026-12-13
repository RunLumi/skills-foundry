# Measurement and evidence contract

Primary metric: **retained independent repositories**, counted once per repository, excluding RunLumi/owner-controlled repositories, test fixtures, forks without independent maintenance, and duplicates.

## Definitions

| Event | Definition | Acceptable evidence |
|---|---|---|
| Invitation | One relevant maintainer deliberately contacted with authorization | Dated contact record, no private information in public docs |
| Attempt | Maintainer actually tries Lumi on an existing skill workflow | Opt-in observation or report |
| Activation | Completes a local diagnostic, lock/check or review on a real repository and understands the result | Public workflow/commit or consented, sanitized execution record |
| CI integration | Reviewed check added to a recurring real workflow | Public PR/workflow or opt-in confirmation |
| Retention (7d) | At least seven days after first activation, check remains enabled and ran again, or maintainer documents repeat real use | Public run or opt-in confirmation |
| Incremental finding | Actionable, reproducible issue that the maintainer's existing workflow did not already catch or explain adequately | Fixture/reproduction, baseline comparison and maintainer confirmation |
| False positive | Finding that is not actionable under documented policy or incorrectly asserts an issue | Reproduction and maintainer disposition |
| Task improvement | Skill-assisted outcome beats comparable baseline under declared task rubric, without worse critical failures | Actual paired outputs, grades, identities and limits |

A page view, download, star, simulated result or internal CI run is not an activation or retention. Keep separate counts for unknown retention and confirmed non-retention. Deduplicate by repository; no passive private repo fingerprinting. Record numerator and denominator, date window and sample limitations. Do not estimate installations from website analytics.

## Scorecard (initial state)

As of 2026-12-14: no verified external activation, retention or incremental-finding records available in this repository's evidence of adoption. This means unmeasured/unknown actual usage, not proof nobody uses the project.

| Metric | First target | 30-day target |
|---|---:|---:|
| Relevant invitations | 20 by day 14 | Record denominator |
| External activations | 5 by day 14 | 10 |
| 7-day retained repos | 3 by day 14 | 5 |
| Incremental findings | 1 by day 14 | 3 |
| Median time to first useful report | Measure | <=5 min for supported setups |
| Median time to CI integration | Measure | <=10 min for supported setups |
| Complete actual paired evaluation | 1 pilot | >=1 |
| Critical unsafe actions or unauthorized data transmission | 0 | 0 |

Targets are hypotheses. Small samples: show raw counts and individual reasons, not precise general market estimates. Start the clock at usable release, not first code commit.

## Pilot record (opt-in; one record per repo)

Use the repository's pilot feedback issue form, or private owner-approved notes if participants do not want public attribution. Never request secrets, private code, full logs, absolute local paths or installed instruction contents.

- Date; anonymous participant key or consented public repo link; independent/internal; maintainer role; permission to quote.
- Agent + version; installer + version and copy/symlink mode; OS/Node; skill source (local, external or mixed); task and existing alternative.
- Tool revision; exact safe command; outcome (pass, actionable finding, false positive, unsupported, blocked, error); time to first result; integration time.
- Incremental value versus existing alternative; reproducible issue (sanitized); next action and whether they would keep the tool.
- Day-7 status: still enabled and ran again / repeat manual use / removed / unknown; reason and supporting link if available.

Never publish participant details or logs without permission. A missing record is unknown, not a success.

## Weekly decision note

1. Window, release SHA, invitations/attempts/activations/retained cohorts and evidence links.
2. What users actually did, largest failure mode, incremental findings versus alternatives, false-positive/maintenance burden.
3. One next experiment, owner, time/cost cap and pass/fail criterion.
4. Stop/pivot decision if thresholds in strategy.md fail; outstanding authorization or deployment blockers.
5. Actual skill evaluation results (including negative or inconclusive) separately from product adoption.

The registry evidence schema and offline kit are for skill performance; adoption is measured here. Keep the two separate. No invented benchmark, installation or retention records.
