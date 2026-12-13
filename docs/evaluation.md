# Evaluation protocol

Measure task success, not subjective skill quality. No benchmarks are currently published.

For each skill, define a task distribution, fixed scoring rubric and hidden or held-out cases before running. Compare the same model/version and tool permissions with and without the skill. Randomize or pair cases where possible; repeat stochastic trials. Report sample size, pass counts, uncertainty, latency, cost, token counts and critical failures. Keep a version-specific manifest including skill commit, model, runner configuration, fixture hash, dates and raw sanitized evidence. Don't compare scores across unrelated tasks or changed rubrics.

Distinguish:
- Format valid: structural checks passed.
- Reviewed: a human inspected a specific immutable source revision (not a safety guarantee).
- Evaluated: measured on explicitly documented tasks; not general effectiveness.

No executable skill evaluation in ordinary CI. Design and validate a separate disposable sandbox with denied network by default, no credentials, synthetic files, resource limits, audit trails and an explicit permission model. Require manual review of any unexpected tool use. Stop on evidence of data exfiltration, unauthorized modification or sandbox escape. Report negative results as faithfully as positive ones.
