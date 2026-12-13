# Installer interoperability — narrowly supported layouts

## Why this work matters

The skills CLI supports copy and symlink installation; its documented shared location is .agents/skills. At upstream v1.10.1 (commit 71e158fd4abf3aa2f1c9d51d06e83d74a1cfa862), the installer creates relative links on POSIX and absolute junctions on Windows. Refusing every symlink therefore blocks a normal project layout. This is source-derived evidence of a compatibility problem, not proof of user demand or successful runtime integration.

Primary references inspected 2026-12-14:
- https://github.com/vercel-labs/skills/blob/main/docs/commands.md
- https://github.com/vercel-labs/skills/blob/71e158fd4abf3aa2f1c9d51d06e83d74a1cfa862/src/agents/installer.ts
- https://github.com/vercel-labs/skills/releases/tag/v1.10.1

## Supported subset

| Layout | Proposed CLI support | Evidence |
|---|---|---|
| Regular project-local copied skill directories under the six roots | Yes | Existing copy fixtures and CI; actual installer/agent activation still unverified |
| POSIX relative same-name direct alias, e.g. .claude/skills/example -> ../../.agents/skills/example | Yes, when canonical SKILL.md is independently inventoried | Source-derived topology regression tests added; verify exact-head CI |
| Equivalent links under .codex/skills, .cursor/skills, .github/skills | Same restricted shape | Not a claim that those agents create or activate these paths |
| Windows absolute junction, absolute symlink, canonical root/ancestor symlink, nested link, dangling/cross-name link, node_modules-backed canonical link | No, fail closed | Negative tests and explicit remediation |
| Global paths, custom layouts, runtime-loaded skills, full standards validation | Not covered | Separate real environment validation required |

Never dereference alias paths. Accept only the exact relative target string pointing to a same-name direct directory below .agents/skills. Independently inventory the canonical path with all ancestors and companion files checked under existing no-follow rules. Reject if its SKILL.md is absent. Count physical skill directories and aliases separately. The scanner never fetches a target, runs a skill, rewrites a link or changes installation mode. As before, use stable checkouts, not concurrent hostile filesystem writers.

Lock format remains schemaVersion 1 for ordinary copy-only inventories. Inventories with supported aliases use schemaVersion 2 with an aliases array of {path,target}, sorted by path; the target is the exact relative link string. Existing v1 locks remain readable and are not automatically rewritten. Adding/removing an alias counts as drift even if canonical bytes are identical. Unsupported retargeting is an incomplete scan (exit 2). JSON diff has additive alias fields; consumers should check exit codes and schema, not assume all changes are file edits. Older CLI versions cannot read alias-aware locks; upgrade reviewed checkers before adopting v2.

## Reproduce

```sh
node --test test/skillguard-aliases.test.mjs
```

The tests reconstruct the documented topology in temporary directories and validate v1/v2 locks, unchanged/changed companion files, alias addition/removal and rejected link shapes. They do not run upstream installer code or an actual agent. Native Windows junctions are deliberately not exercised as supported aliases.

## Next real-world gate

On an authorized disposable project, install a harmless inspected local skill with a pinned, reviewed installer version in copy and symlink modes. Record the actual filesystem layout and OS, run scan and diff, then test that the named agent/version actually discovers and activates it. Capture elapsed setup time and compare with the installer's own status and ordinary Git diff. If it produces a different topology, do not silently broaden filesystem access; reproduce it, determine the actual developer need, and document unsupported cases.

Do not invoke a package from an untrusted PR or silently install dependencies merely to run tests. External repository changes and paid evaluation require authorization.
