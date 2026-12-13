# Evaluation protocol

Measure task success, not subjective skill quality. Ten public calibration suites are defined; no measured model results are currently published. Public cases are useful for calibration, but they are not held-out tests and may be overfit.

For each skill, define a task distribution, fixed scoring rubric and hidden or held-out cases before running. Compare the same model/version and tool permissions with and without the skill. Randomize or pair cases where possible; repeat stochastic trials. Report sample size, pass counts, uncertainty, latency, cost, token counts and critical failures. Keep a version-specific manifest including skill commit, model, runner configuration, fixture hash, dates and raw sanitized evidence. Don't compare scores across unrelated tasks or changed rubrics.

Distinguish:
- Format valid: structural checks passed.
- Reviewed: a human inspected a specific immutable source revision (not a safety guarantee).
- Evaluated: measured on explicitly documented tasks; not general effectiveness.

No executable skill evaluation in ordinary CI. Design and validate a separate disposable sandbox with denied network by default, no credentials, synthetic files, resource limits, audit trails and an explicit permission model. Require manual review of any unexpected tool use. Stop on evidence of data exfiltration, unauthorized modification or sandbox escape. Report negative results as faithfully as positive ones.

## Evidence records (v0.2)

Keep reviews and runs in registry/evidence.json. The file is intentionally empty at launch. Review additions require maintainer inspection and real evidence; CI only checks shape, consistency and exact source identity. Never copy synthetic unit-test records into the public file.

Common fields: id (unique kebab-case), slug, sourceKey (from generated catalog), date (YYYY-MM-DD), reviewer (attribution), limitations. Review adds scope and outcome (no-issues-observed or concerns-found). A run adds model (exact version), protocol, configuration, benchmarkId, benchmarkVersion, benchmarkKey (from generated benchmarks.json), and trials. Each trial has caseId, repeat (positive integer), baseline and withSkill (booleans), and rationale (sanitized paired evidence). Cover every public case equally; use identical conditions for each paired trial. Publish underlying sanitized transcripts or artifacts in a separately reviewed PR when available; absence limits reproducibility. Never put secrets in records. A SHA-256 benchmark fingerprint covers the suite identity and ordered public cases, so even an unbumped fixture edit invalidates matching results. Preserve older records when source or benchmark changes; the site excludes them from current summaries.

Run summaries report counts, paired improvements/regressions and percentage-point differences, not statistical significance. No leaderboard or cross-task ranking until comparable held-out evidence exists. A model run is not a security review or proof of compatibility. Public examples cannot establish generalization.

## Manual evaluation workbench

Every benchmark page exposes a JSON task packet, including exact skill and suite fingerprints, and a local recorder. The packet is public and includes grading criteria; keep these out of the task prompts. Run both conditions in fresh matched sessions yourself; alternate order where practical and blind the grader to condition when possible. The one-pair-per-case recorder exports a draft run object, never executes a model, sends data or publishes evidence. Add the object to the runs array in registry/evidence.json with sanitized supporting transcripts and a PR. Never enter secrets. For more repeats, prepare a run directly using the same schema. The manual helper is a calibration aid, not an independent evaluator or proof of efficacy.

## Repeated, condition-masked manual evaluation

Use the [offline evaluation kit](offline-evaluation.md) to prepare randomized paired sessions, record real outputs, export grading packets without condition labels, then assemble an evidence draft and audit. Optional auditKey binds the separately reviewable sanitized audit; it does not certify authenticity. The local work directory is ignored by Git. No model calls, uploads or execution are performed.
