---
name: arch-workflow
description: Route complex or risky work into proportional execution, scoped specialist roles and evidence-based completion.
---

Fast: small, reversible, unambiguous work with a local effect. Execute directly and perform the relevant lightweight check; no agent or elaborate plan.
Standard: bounded feature/bug work. Establish observable acceptance criteria, inspect relevant code, implement and run targeted checks. Load only matching skills. Self-review is sufficient when risk is low; identify it honestly.
Architect: cross-package contracts, security/data changes, migrations, ambiguity or broad impact. The main conversation coordinates. State criteria, boundaries and risks, then select only roles that resolve a concrete uncertainty: arch-architect for tradeoffs; arch-implementer for scoped changes; arch-tester for acceptance evidence; arch-reviewer for independent read-only assessment. Use these only when delegation is authorized and available. Otherwise perform sequential roles and disclose the independence limit. No mandatory fan-out, background loops or recursive delegation.
Give each worker a bounded task, ownership, relevant paths/revision, criteria and expected result; avoid full transcripts. Do not let workers edit the same files concurrently. Receive concise evidence, not raw logs. An independent reviewer receives requirements/diff/constraints, not suggested findings. The coordinator validates reported triggers and impact before accepting fixes; record confirmed, rejected or unresolved.
Checkpoint with arch-handoff before compaction or a phase transition. On resume revalidate revision, dirty paths and evidence. Finish against the criteria using arch-quality-gate; missing required checks stay blocked. Agent activity and hook silence are not proof of success.
Use installed skills first; discover/install only through the approved internal marketplace. No public marketplace fallback, dependency downloads or permission bypass. External writes retain their own task authorization.
