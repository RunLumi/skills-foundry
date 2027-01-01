# Execution state and decision log

Last checked 2026-12-14 from GitHub. Update only from observed evidence.

## 2027-01-01 local review on 0283915

The 100-entry Markdown limit could hide every changed alias and root path after a large file list. A regression fixture failed before the change and passed after reserving space for each affected category. To roll back, restore the previous section allocation in `renderDiffMarkdown`. Inventory, JSON and exit codes are unchanged.

On Windows with Node 24.24.0, `node scripts/check-agent-instructions.mjs` passed with the Windows symlink checkout warning. In an isolated worktree, `node scripts/validate.mjs` and `node scripts/build.mjs` passed. `node --test` passed 66 tests with 8 skips. The starter shell step also ran under Git Bash with unchanged, truncated drift and unavailable inputs. Alias truncation used synthetic data. The maintainer should verify native aliases on Linux CI before release. Remote CI and independent adoption remain unverified.

| Item | Verified state / next action |
|---|---|
| Default branch | v0.8 + strategy merged, main CI passed: [49b0f1ec](https://github.com/RunLumi/skills-foundry/commit/49b0f1ec3d9dac671b9069bda14f25e975018ed7), [49141491703](https://github.com/RunLumi/skills-foundry/actions/runs/49141491703). |
| PR #4 | No-lock comparison and restricted canonical aliases passed exact-head CI: [00000dc0](https://github.com/RunLumi/skills-foundry/commit/00000dc0f42fb6cd7151c5850b92baaadd64062b), [49142393733](https://github.com/RunLumi/skills-foundry/actions/runs/49142393733). Not merged at inspection. |
| Current revision | Git symlink CLAUDE.md -> AGENTS.md, repository instruction check, Markdown comparison and actual starter shell-step regression tests proposed. New exact-head CI pending at authoring. |
| Detached v0.9 | [93c6a414](https://github.com/RunLumi/skills-foundry/commit/93c6a414228317477118942453abf084c29b0163) remains separate; not in main, no verified CI. |
| Production website | Deployment unverified; authorized owner must deploy approved revision and verify exact served commit. |
| Actual installer/agent activation | Source-derived POSIX topology fixtures passed; actual upstream installer and agent execution unverified. Windows absolute junctions unsupported. |
| Independent efficacy | Calibration/evaluation toolkit exists; no verified independent model results. |
| External adoption | No verified independent activations, retention or incremental findings. |

## Decision

Keep the quality-toolchain wedge narrow: one reviewed CLI, no-lock comparison, safe project-local interoperability, readable PR report and complete machine data. The report addresses an observed gap in the existing starter (raw console output rather than a job summary). Tests run the starter's exact shell step against the real catalog in disposable checkouts. This is internal engineering evidence, not evidence of external demand or a real GitHub installation. Do not count synthetic drift as an incremental user finding.

Use AGENTS.md as the single maintained instruction file; CLAUDE.md is a relative Git symlink. CI validates the Git mode and exact target, including working-tree resolution on POSIX.

## Next observable actions

1. Verify the proposed revision's exact-head CI and maintainers' review, then release the approved PR #4 baseline. Main-branch CI and live deployment are distinct checks.
2. Reproduce real upstream installer copy and supported alias modes in a disposable authorized project, test harmless agent activation and record exact versions.
3. Try the CI starter on one authorized foundry repository. Measure setup time, actual PR report, a deliberate change and recovery, and incremental value compared with normal Git diff/installer.
4. Observe independent first-use attempts and record feedback/retention per measurement.md. Fix real friction; do not expand the platform without evidence.
5. Run one genuine paired and held-out evaluation when task, model and evaluator are authorized. Publish only reviewed actual evidence.

Provisional resource limits: eight hours/week and US$50/month, not spending authorization. No external repo modification, deployment, outreach or model run claimed by this update.

Log format: date | task ID | owner | approved scope | revision | evidence | observed outcome | limitations | next action/blocker.
