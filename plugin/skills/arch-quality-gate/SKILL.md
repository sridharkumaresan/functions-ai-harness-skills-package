---
name: arch-quality-gate
description: Assess change or release readiness against repository quality gates and report pass, fail, blocked or not-run evidence.
---

Identify the repository's required checks and acceptance criteria from its instructions, CI configuration and approved team policy. Do not invent thresholds or treat optional checks as required. If the gate definition is missing, report it as unresolved and propose a small project-specific checklist.
Give each consequential criterion an ID, observable expected behavior/threshold, verification method and evidence owner. Derive thresholds from requirements; include relevant failure cases.
Bind evidence to the current commit and relevant working-tree changes, command/job, environment and result. Reuse successful evidence only while inputs and requirements remain unchanged. A green pipeline for another SHA is not evidence for this change.
Evaluate applicable build/type checks, tests, lint, security, accessibility, performance and required human approvals. Use existing approved tooling; do not install scanners or fetch public marketplace skills. Find missing skills only through the approved internal catalog. A missing tool, skipped job or inaccessible report is blocked/not run, never a pass.
Report a compact table: required check, status, evidence and next action. Overall pass requires every required criterion to pass; any failure means fail; unresolved required checks prevent pass. Explain waived criteria only when an authorized waiver is evidenced. Keep raw logs out of the response.
Never weaken tests, protected-branch rules, required approvals or CI failure settings to obtain green status. Quality assessment does not authorize push, merge, deployment or external posting. GitLab and organizational controls enforce the actual gate; this skill supplies evidence, not certification. For pipeline diagnosis load arch-gitlab-pipeline only if needed.
