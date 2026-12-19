# Product strategy — Lumi Skills

Decision date: 2026-12-14. This is a strategy hypothesis, not proven demand. The repository is currently pre-launch. See progress.md for verified implementation status.

## 1. Outcome and target customer

**Lumi Skills: the open quality toolchain for AI-agent skills.**

Help developers answer: "Is this skill correctly packaged, unchanged except as reviewed, compatible with my environment, and actually worth using?" Support any skill source, including competing catalogs, existing installers and private team-authored skills.

The initial user is a maintainer or technical lead of a GitHub repository with project-local skills and recurring AI-assisted code review, release or verification tasks. Their current alternative is an installer plus Git diff, manual inspection and existing validators/scanners; for many developers that is enough. The maintainer can add a read-only check without a procurement process. Large enterprises, global user configuration and non-developer consumers are not the first wedge.

Job: before merging a skill change, find actionable packaging or integrity issues and understand the changes, without running untrusted instructions or exposing the repo. Afterward, measure whether the skill helps the actual task. Success is better decisions and less repetitive manual work, not a new tool for its own sake.

## 2. What is known and what is not

### Competitive evidence (checked 2026-12-14)

| Existing solution | What it already does | Implication |
|---|---|---|
| Vercel skills CLI | Installation, discovery, lockfiles, update checks, local modification/missing/untracked status, CI exit behavior, symlink and copy installation | Do not compete as another installer or assume drift checks alone are differentiated. Test coexistence with real layouts. |
| Agent Skills specification and skills-ref | Standard format, optional bundled resources, reference validation | Use the standard and reference validator; Lumi's current simplified hosted format is a subset, not full validation. |
| Cisco AI Defense skill-scanner | Best-effort skill security analysis | Integrate or recommend established scanners where appropriate; do not promise complete threat detection. |
| Snyk agent-scan | Analysis of agent/skill/MCP components with an API-assisted option | Keep local-only diagnostics clearly separate; do not silently transmit content. |
| Native agent tooling | Repository-local skills and repeatable workflows; actual discovery and execution behavior varies by agent/version | Verify real load/activation in named versions, not a theoretical compatibility matrix. |

Primary references:
- https://github.com/vercel-labs/skills/blob/main/docs/commands.md
- https://github.com/vercel-labs/skills/blob/main/AGENTS.md
- https://agentskills.io/specification
- https://github.com/cisco-ai-defense/skill-scanner
- https://github.com/snyk/agent-scan
- https://developers.openai.com/blog/skills-agents-sdk
- https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra

Refresh the actual behavior of substitutes before implementing an overlapping feature. Links describe capabilities as of the review, not permanent guarantees.

### Load-bearing hypotheses

1. Teams experience recurrent skill packaging, compatibility, change-review or effectiveness problems that existing tools do not address adequately.
2. A safe independent quality check can deliver an actionable result within five minutes and a CI integration within ten minutes for supported projects.
3. Enough teams will keep using a free, vendor-neutral check without joining a new marketplace; useful outputs and genuine case studies can attract others.

No current evidence establishes these hypotheses. All adoption targets are experiments, not forecasts.

Strongest objection: Git diff plus existing skills tooling and scanners may be sufficient. Also, models may become good enough that many instruction-only skills add little value or even harm. A separate checker may create unnecessary CI noise. Therefore compare against the best current alternative on real tasks, measure incremental findings and maintenance burden, and stop if the gap is absent.

## 3. Product architecture

One workflow, not twelve disconnected products.

1. **Inspect (existing foundation):** inventory and source identity, local format diagnostics, references and dependency facts, actionable errors. Work with skills already in the repository.
2. **Review and protect (existing foundation / next improvement):** independent trusted baseline, change report by bundle, exact artifact identity, reproducible fixtures and CI gate. Give a maintainer a clear reason to act. No automatic blessing of drift.
3. **Prove and improve (existing evaluation foundation):** evaluate task outcomes and skill selection/activation, compare with no skill and with the existing workflow, record failures/cost/limitations, keep results version-matched.
4. **Discover and contribute (existing catalog):** free browsable and agent-readable registry, editor, examples and source links. Publish only useful skills with permission boundaries, clear ownership and honest evidence. Registry is a distribution surface, not a prerequisite to use the tooling.

Single standalone offline CLI initially; website at /skills/ as an independent static deployment. Standard JSON outputs and existing formats over a proprietary runtime. Reuse reference validators and established security tools through explicit documented integrations, with separate trust and permission boundaries. Do not build a package manager, security scanner or agent runtime unless evidence and a new approved decision justify it.

## 4. Critical product gap: common installation layouts

The released v0.8 SkillGuard refuses symlinks, including common aliases created by existing installers. Upstream skills v1.10.1 source confirms POSIX relative canonical aliases and Windows absolute junctions. The current PR proposes the smallest safe interoperability change: record direct same-name relative aliases into the already scanned canonical root without following them. All other layouts fail closed. See installer-compatibility.md. This is source-derived compatibility work, not verified adoption. Before expanding features:

- Collect fixtures from current supported installer copy and symlink modes, with explicit version and OS.
- Keep default fail-closed; provide a useful diagnostic and safe supported copy-mode workflow.
- Evaluate a separately reviewed design for canonical in-project targets: bounded resolution, reject escapes/cycles/dangling targets and unsafe ancestors, record alias identity and target bytes; no external target reads or automatic changes. No claim of support until tests and real activation pass. Prefer an existing safe mechanism if it works.
- Do not implement broad home-directory discovery or assume directory names establish runtime compatibility. Test the actual load and a harmless selected task in each claimed agent/version.

## 5. Distribution and compounding advantage

- First users: this repo and one authorized foundry repository; these are internal pilots, not independent adoption.
- First external audience: maintainers with existing skills, actual recent skill changes and CI. Contact 20 high-fit maintainers individually over the first two weeks with permission; ask for a short real test, not a star. Observe failures and fix the biggest recurring friction.
- GitHub README quickstart, pinned downloadable artifact and a minimal reviewed CI example. Make removal easy; do not require a site visit or account.
- Publish one consented case study per reproducible incremental finding. Use real before/after evidence, negative results and installation instructions. Share in relevant OSS communities only with permission and according to their rules. SEO pages should answer actual technical questions; no mass-generated doorway pages.
- Turn recurring foundry workflows into tested, reusable skills. Preserve attribution and upstream links. Community evaluations and real fixtures can compound; raw generated prompt count cannot.

Potential moat is an opt-in corpus of real, sanitized failure fixtures, cross-agent compatibility evidence, credible paired/held-out evaluations and integrations maintained by independent users. It is not a lockfile, a prompt library or a clever UI. Avoid closed formats and use an open contribution model so other tools can reuse evidence.

## 6. Economics, priorities and constraints

Free public tools, no required account, no runtime database. Keep current static architecture. Assume a solo founder/maintainer with a provisional budget of 8 hours/week and at most US$50/month incremental infrastructure/model costs; these are planning constraints, not spending authorization. Use deterministic tests first. Model evaluation costs must be explicitly approved.

Time allocation for the first four weeks: 50% onboarding/pilot fixes, 30% distribution and interviews, 20% evidence and maintenance. Do not spend an entire week on internal architecture.

Potential future paid features (organization policy/reporting or private evidence management) are out of scope until independent retained use and actual requests from multiple prospective payers. Keep core OSS utility independent of any paid service. No subscription or revenue forecast yet.

## 7. Decision thresholds

- Week 1: launch reviewed baseline; complete 2 internal dogfood journeys; observe at least 3 external first-use attempts if permissions/availability permit. If launch is blocked, record owner and blocker, do not start the adoption clock.
- Day 14 after launch: 20 relevant invitations; at least 5 external activations and 3 repositories retaining the check after seven days. Targets, not promises.
- Day 30: 10 activated external repositories, at least 5 retained, at least 3 independently reproducible incremental findings compared with the best substitute. Obtain at least one honest paired evaluation. If less than 3 of the first 20 invitations activate, interview and simplify/pivot. If fewer than half of activations retain, investigate false positives, duplicate functionality and integration effort; no speculative feature expansion.
- Day 90: conditional goal of 25 retained independent repositories, 10 independent contributors and 3 useful, independently reproducible held-out evaluation reports. If thresholds are missed, narrow further or stop; do not inflate stars, downloads or internal usage to compensate.

The north star is retained independent use with demonstrated incremental utility. Universal developer adoption is an ambition, never a release criterion or factual claim.

## 8. Current execution decision: make the first review useful

The original no-lock proposal and restricted canonical-alias revision both passed CI. Main remains v0.8 until the current PR is approved and merged. Do not advertise unmerged capabilities as a released product.

One immediate usability improvement is to surface the existing deterministic comparison directly in GitHub's job summary. Developers should be able to see the change count, entrypoint changes, supporting-file changes and aliases, know whether to review or investigate an unavailable scan, and retrieve full JSON only when needed. Keep the report local, bounded and literal; use normal Git diff for content review. No separate review service, additional runtime, or new CLI subcommand.

The current release must demonstrate the complete journey: reviewed CLI, real supported installation layout, copy-ready advisory PR report, a deliberate change detected, a clean comparison after restoration, and an honest contrast with the user's existing workflow. Internal catalog fixtures test correctness, not customer value. The next gate is a real authorized repository, followed by independent first-use observations.

### Explicit product decision rules

- A developer with existing skills should get a useful report without creating a lock or changing agent/installer. Preserve optional locks for approved baseline workflows.
- Prefer a deterministic result with an actionable explanation to a generic AI-generated risk score. Never claim semantic/security assurance from inventory drift.
- If the review adds no useful information or time savings compared with ordinary Git diff or the installer, do not add more review features merely to look differentiated. Narrow to a recurring failure or test the skill-performance wedge.
- Adoption targets and budget in sections 6–7 remain hypotheses, not spend authorization. Release work, observed use, and meaningful model evidence come before growth or monetization. Keep the free local core independent.

### Seven-day experiment after approved release

Day 1: verify real installer copy and alias layouts on a disposable authorized project, and execute a harmless real agent activation. Day 2: install the starter workflow in one authorized foundry repository and measure setup time plus a deliberate change/recovery. Days 3–5: with approval, observe three independent maintainer attempts; record the existing alternative, first useful finding or duplicate result, and onboarding friction. Days 6–7: fix the most important reproduced issue or document why the existing alternative wins. Ask whether the check stays enabled. Record results before starting another feature cycle.

An outcome report is not a finding, a test fixture is not an external user, and a green job is not unchanged skills. The durable goal is voluntary retained use and demonstrated task improvement.
