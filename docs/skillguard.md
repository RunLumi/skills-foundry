# Lumi SkillGuard — project skill inventory and drift detection

A standalone Node.js 22+ command-line tool, independent of the Lumi registry. No dependencies, account, network requests, automatic installation or execution of skill content.

## Quick start

Inspect tools/skillguard.mjs in a trusted, reviewed checkout. Copy the standalone file into your project outside the scanned folders (for example, tools/skillguard.mjs), preserving its MIT attribution. Then:

```sh
node tools/skillguard.mjs scan
node tools/skillguard.mjs init
node tools/skillguard.mjs check
```

Review every skill and companion file before committing lumi-skills.lock.json. Init refuses to overwrite an existing lock or bless a project with no SKILL.md. A snapshot records existing bytes, not their safety.

Scan covers these fixed project-relative directories, if present: .agents/skills, .claude/skills, .codex/skills, .cursor/skills, .github/skills, skills. All regular files recursively below those roots are hashed (including scripts, references, assets and hidden files). Missing roots are recorded by absence. No global home-directory scanning, automatic discovery of other agent paths, external references or symlink traversal. A narrowly defined direct project-local alias to .agents/skills may be recorded without following it; see [installer compatibility](installer-compatibility.md).

Use --project DIR to select another project. Scan and check support --json for automation. Check exits 0 if unchanged, 1 on drift, 2 for errors. A missing or invalid lock fails closed. Scan can report an empty inventory without claiming it is protected.

## Intentional updates

```sh
node tools/skillguard.mjs check
node tools/skillguard.mjs snapshot > lumi-skills.candidate.json
```

Inspect source changes and the candidate diff. Only a trusted maintainer should replace the reviewed lock, then run check again. Never refresh a baseline automatically just to get green CI. Snapshot writes stdout only; redirect to a new candidate file, not the trusted lock.

## CI with a trusted baseline

Running a candidate checkout's checker against its own modified lock detects accidental drift, but an attacker can change both. For an untrusted PR, run a **trusted copy of the checker** against the candidate checkout with the **trusted base revision's lock**. Use two separately checked-out directories or immutable reviewed artifacts. For example:

```sh
node trusted-base/tools/skillguard.mjs check \
  --project candidate-checkout \
  --baseline trusted-base/lumi-skills.lock.json
```

This deliberately rejects even intentional skill changes until a maintainer reviews them. Do not expose secrets to candidate code or use pull_request_target to execute untrusted files. Use read-only disposable runners; never execute candidate skills or candidate versions of the checker. Protect the workflow, checker, lock and agent configuration with repository review rules. For approved changes, require a trusted maintainer to explicitly approve the baseline update under your own change-control policy.

## Scope and limits

- Detects byte and path drift within supported roots; includes additions, deletions and nested file edits. Does not establish provenance, license, safe behavior, capability enforcement, semantic equivalence, or whether an agent actually loads those folders.
- Does not cover global skills, alternate/custom roots, agent configuration outside the roots, executable bits, empty nested folders, runtime dependencies, network-fetched content, filesystem permissions or transitive effects. Scan on a stable checkout, not concurrently with untrusted writers; this is not a hardened filesystem sandbox.
- Refuses symlinks other than the exact supported canonical alias (including ancestors of skill roots), nonregular files, nonportable paths, case collisions, excessive depth, 10,000 files/directories, 8 MiB per file, or 64 MiB total. A failed scan does not produce a valid baseline.
- The lock contains relative paths, sizes and hashes, not file contents. Review metadata before sharing; even hashes can disclose low-entropy content. Do not place secrets in skill directories.
- No dependency on a specific skill marketplace. It can protect locally installed, vendored, or team-authored skills so long as they are in supported folders.

## No-lock checkout comparison

Run `node tools/skillguard.mjs diff --against ../trusted-base --project ../candidate` with a reviewed checker. Add `--json` for a structured report. No lockfile creation or candidate execution. It compares every inventoried file and root; it reports first skill additions and last removals. Both inventories without SKILL.md are an unavailable comparison (exit 2). Exit 1 means drift, not necessarily a defect. See [CI integration](ci-integration.md) for the copy-ready advisory GitHub Actions workflow and its trust boundaries.

## Human-readable PR summary

Add `--markdown` to `diff` to produce a bounded review report. The report lists counts and prioritized paths in literal fenced blocks, never raw instructions. Entry points, other inventoried files, aliases and roots are separate categories. Exit codes are unchanged. At most 100 paths are shown; `--json` remains complete. The starter GitHub Actions workflow places the report in the job summary. Treat changed files as a review signal, not a confirmed defect. See [CI integration](ci-integration.md).
