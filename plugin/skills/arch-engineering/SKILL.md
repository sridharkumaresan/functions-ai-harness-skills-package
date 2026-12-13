---
name: arch-engineering
description: Implement or review repository changes across web, JVM and Rust projects; use for coding work that needs stack-specific checks.
---

Inspect the task's manifests and nearby implementation to identify stack and versions. Read only the matching reference below; for mixed repositories use the relevant package boundary. Treat “tx” as ambiguous; infer TypeScript only from files or clarify if it affects implementation.
- HTML, CSS, SCSS, JS, TS, JSX, TSX, React, Angular, Vue, Next.js: [web](references/web.md).
- SharePoint Framework: [SPFx](references/spfx.md).
- Java: [JVM](references/java.md).
- Rust: [Rust](references/rust.md).
For architectural decisions, state the constraint, viable options, recommendation and consequence briefly. Do not turn a small fix into a migration. Check working-tree changes before editing. Use installed tooling and repository scripts; do not fetch packages automatically. Validate behavior at the changed boundary, including negative cases when meaningful. Report exact checks and failures; separate pre-existing failures from regressions only with evidence.

Before adding code, check whether an existing helper, platform primitive or configuration already meets the requirement. Introduce an abstraction only for demonstrated duplication or a current boundary. State non-goals for broad tasks; keep diffs focused and preserve required security/tests rather than minimizing line count at their expense.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
