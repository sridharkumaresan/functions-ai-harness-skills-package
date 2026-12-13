---
name: arch-code-review
description: Review code changes for actionable defects, security risks and regressions; produce concise evidence-based findings.
---

For consequential changes, prefer an authorized independent read-only reviewer given the requirement, diff/base and relevant constraints, without the implementer's proposed findings. If unavailable, label self-review honestly.
Read repository review rules and the requested diff against its intended base. Resolve the scope and revision before judging changes; preserve local edits. Inspect affected callers, contracts and tests only as needed.
Prioritize correctness, security boundaries, data handling, accessibility and compatibility with the installed stack. Check performance when a concrete path or measurement supports the concern. Separate pre-existing defects from regressions. Do not invent problems to fill a quota or report style preferences as defects.
For each finding give severity, file and narrow line location, triggering conditions, user impact, evidence and a practical correction. Mark uncertain hypotheses as questions, not confirmed findings. If no actionable findings are found, say so and state relevant coverage gaps; this is not proof of safety.
The coordinator validates each finding against current code or a focused reproduction before fixing it; mark confirmed, rejected with evidence, or unresolved. A read-only reviewer must not execute shell commands or edit files. Run checks through the implementation/testing role when authorized. Reuse evidence for unchanged code; distinguish inspected, executed and unavailable checks. For a release-readiness decision, use arch-quality-gate only when needed.
Default to a review draft. Post GitLab comments only when explicitly requested, verify MR and revision, and read existing comments before retrying an uncertain write. Use approved internal tools only. Missing review capabilities may be sought only in the approved internal marketplace; never search or install from a public marketplace.
