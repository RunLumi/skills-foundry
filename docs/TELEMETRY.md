# Telemetry (Lumi Skills)

`skills-foundry` (SkillGuard and the open-source Agent Skills quality toolchain) runs local-first and does **not** collect skill content or repository metadata silently.

Canonical portfolio telemetry checklist for RunLumi apps, games, and sites: <https://github.com/RunLumi/telemetry/blob/main/docs/ADOPTING.md>.

## Policy

- **Local tools stay local:** Do not add silent network transmission, analytics pixels, or tracking to SkillGuard or local CLI checks.
- **Never leak user content:** Do not transmit skill contents, file names, repository metadata, or user prompts.
- **Product skills alignment:** Any skill authored or reviewed for RunLumi apps, games, or sites that touches analytics or privacy disclosures must follow the shared `RunLumi/telemetry` checklist (on by default with a visible Settings off switch for configured product builds, allowlist-only anonymous events, no config = no telemetry, honest privacy/store copy).
