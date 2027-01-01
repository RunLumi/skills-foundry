# Adopt Lumi SkillGuard in an existing repository

## Why use it?

Use a reviewed standalone checker to compare all inventoried skill files, including scripts and references, across supported project folders. It is complementary to normal Git diff (which is still needed for content review), your existing installer and security scanners. No account, backend, model calls, automatic installation or lockfile required for checkout comparison.

This is an incremental-value hypothesis: test whether this focused report makes your real review faster or catches something the existing workflow misses. If it does not, remove it. No claim of protection outside supported roots.

## First useful report — one command

1. Inspect `tools/skillguard.mjs` at a reviewed immutable Lumi commit. Copy it outside your scanned roots (for example, `tools/skillguard.mjs`), preserving its MIT attribution. Requires Node 22+. A version supporting `diff` is required.
2. Prepare separate stable checkouts of your trusted base and candidate. Do not execute candidate scripts.
3. From the directory containing the reviewed checker:

```sh
node tools/skillguard.mjs diff --against ../trusted-base --project ../candidate
```

Use `--markdown` for a bounded, human-readable review report (also used by the GitHub Actions starter). It separates SKILL.md entrypoints, other inventoried files, canonical aliases and roots. Names appear in fenced literal blocks without instruction contents. The default report shows up to 100 changes and reserves at least one path for each affected category. Counts include omitted paths. When the report indicates truncation, run the comparison again with `--json` in place of `--markdown` for the full result.

Use `--json` for structured output (schemaVersion 1, physical skill counts, alias counts, added/removed roots, file identities and alias changes). The command writes no files and ignores both checkouts' lockfiles. Exit 0 = no inventoried drift; 1 = drift (including intended changes); 2 = error, unsupported layout or no SKILL.md in either inventory. Adding the first skill or removing the last one is reported as drift. No skill or companion file is executed. Review source before accepting changes.

For a stable reviewed version over time, use the existing scan/init/check workflow in [SkillGuard](skillguard.md). A checked-in lock can record intentional baseline approvals. The no-lock diff instead answers "what changed between these two snapshots?"

## GitHub Actions setup (target: under ten minutes, not yet measured externally)

Copy the reviewed CLI into your repository at tools/skillguard.mjs and land it on the default branch in an approved PR first. Then copy [the starter workflow](../examples/github-actions/skill-review.yml) into .github/workflows/skill-review.yml. Review the pinned actions, branch protection and runner settings. Test a normal PR and a harmless companion-file edit. Remove the deliberate change and confirm the output returns to no drift.

The example uses a read-only pull_request job, exact base SHA and proposed merge-result SHA in separate checkouts, no persisted credentials, no submodules or LFS, no candidate execution and no network inside SkillGuard. GitHub checkout and runtime setup themselves use normal network access. It runs the checker from the trusted base, not the candidate. It ignores a candidate-rewritten lockfile.

**Advisory by default:** exit 0 publishes an unchanged report; exit 1 publishes a Markdown change report in the GitHub Actions job summary and an explicit warning for maintainer review; exit 2 publishes an unavailable summary and fails the job. The report does not execute candidate content or expose raw instructions. A green advisory job is not a statement that files were unchanged. A team may choose a strict unchanged-files policy by making exit 1 fail, with a separate reviewed process for intentional skill changes.

**Trust boundary:** a workflow definition in a candidate PR can itself be changed. The starter is not an adversarial enforcement guarantee. For security-sensitive gates, have the workflow and checker controlled independently of the candidate (e.g. a protected, organization-required workflow or separate trusted CI) and run against the exact candidate revision. Protect workflow/checker changes with maintainer review; do not switch to pull_request_target to execute untrusted code. A base SHA is trusted only under the team's change-control policy. This tool does not inspect every repository path or agent configuration.

## Layout limitations

Supported fixed project-relative roots: .agents/skills, .claude/skills, .codex/skills, .cursor/skills, .github/skills, skills. Only exact direct same-name relative aliases into the independently scanned .agents/skills root are accepted; other symlinks, unsafe paths, nonregular files and incomplete scans are rejected. Global skills, other directories, executable bits and runtime dependencies are not checked. Use a reviewed project-local copy layout when the installed topology is unsupported. No link traversal. See [installer compatibility](installer-compatibility.md). Actual agent loading must be tested separately.

## Verify our own implementation

```sh
node --test test/skillguard-onboarding.test.mjs test/skillguard-report.test.mjs
```

The integration test copies the actual first-party Lumi catalog into two temporary checkouts. It detects a deliberately edited instruction even after a candidate-controlled lock is refreshed, never runs a replaced candidate checker, restores the temporary file and confirms no drift. It also covers first skill addition, last skill removal, symlink failure and companion-file drift. This is internal dogfooding, not an external user result, actual agent activation test or security certification. CI runs it through npm test; the report test executes the exact shell step extracted from the example workflow against actual catalog fixtures, verifying unchanged, drift, restoration and incomplete-scan handling. It does not exercise GitHub checkout itself or a real target repository; those remain launch gates.

## Give us a real failure

Use the pilot feedback issue form. Tell us your existing installer/agent/version, what you tried, elapsed time, actual finding or failure, and whether normal Git diff or your existing tools already solved it. Do not share credentials, private instructions, logs or absolute local paths. We prioritize repeated, reproducible failures over feature requests.
