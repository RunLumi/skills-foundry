# Offline paired evaluation kit

The kit organizes real manually collected evidence for a named hosted skill. It does not run a model, install a skill, access credentials, upload data or publish results. Use one to ten repeats per public case (100 pairs maximum). Public cases are calibration only.

## Prepare

```sh
npm run eval:kit -- list
npm run eval:kit -- prepare api-compatibility-basics yourname-api-001 3
```

Three cases times three repeats = nine pairs and eighteen independent model sessions. Files are created in .eval-workspace/yourname-api-001/ (ignored by Git). Existing directories are never overwritten. Inspect SKILL.md. Fill details.json before collecting outputs: exact model/version, operator, date, identical settings, no-tool configuration, matched protocol and limitations. This is not cryptographic preregistration; record the plan externally before running if stronger temporal evidence is needed.

## Collect actual responses

Use operator.json in order. Run each session in a fresh isolated text-only environment with identical settings and no tools, secrets or private data. Baseline: task only. Skill-assisted: inspected SKILL.md plus exactly the same task. Keep grading criteria out of prompts. Record every response verbatim in responses.json under its ID, including failures. Redact sensitive content and disclose redactions or deviations. Set sanitized to true only after review. Do not selectively rerun poor outputs. If a session cannot complete, record the observed failure or timeout explicitly instead of omitting it.

## Grade without condition labels

```sh
npm run eval:kit -- blind yourname-api-001
```

Share only blind.json and grades.json with a separate grader. The packet contains tasks, rubrics and A/B outputs, not the mapping to conditions, source identity, model name or execution order. The operator's private plan records independently randomized assignments and execution order. Output wording may reveal the condition; this is partial blinding, not guaranteed double-blind evaluation. Judge each output against the same criterion. Record pass/fail and concise evidence rationale for every ID, name the grader and confirm actual grading before revealing conditions.

## Assemble evidence

```sh
npm run eval:kit -- finalize yourname-api-001
```

The kit rejects changed source/benchmark, changed grading packets, missing responses, incomplete grades and duplicate IDs. It validates the registry evidence schema and emits draft-evidence.json plus audit.json. The optional auditKey is SHA-256 of compact JSON serialization of the parsed audit object (property order preserved). It binds the assembled audit, not the authenticity of the model or evaluator.

Review privacy, actual model identity, grading quality and limitations before submitting a PR. If safe and authorized, add the run object to the runs array in registry/evidence.json and attach a sanitized audit for review. Never force-add the private working directory or commit secrets. The audit includes condition mappings, outputs and grades. Disclose unavailable artifacts and redactions. Maintainers verify authenticity and may reject evidence.

## Interpretation

Report counts, paired improvements and regressions, and percentage-point differences. Three public cases cannot establish general effectiveness. Repeated trials are correlated by case. Do not claim significance or rank unrelated skills from these measurements. Collect held-out cases and independent replications before broader claims.
