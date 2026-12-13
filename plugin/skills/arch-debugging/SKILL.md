---
name: arch-debugging
description: Investigate reproducible bugs, failing tests and unclear technical failures with evidence before speculative fixes.
---

Adapted from Jesse Vincent's MIT-licensed Superpowers systematic-debugging. Original source is retained in the package third-party snapshot; see LICENSE.txt. This local workflow removes mandatory unrelated skills, secret-environment examples and blanket rereading.
1. Capture the exact symptom, relevant error excerpt and smallest reproduction. Inspect recent changes and the affected boundary; do not dump environment variables, customer payloads or complete logs.
2. Trace the bad value or failing assumption to its source. Compare a nearby working implementation and read the relevant section, extending inspection if the cause remains unclear.
3. State one evidence-backed hypothesis, then make a minimal diagnostic check. Avoid stacking speculative fixes. For cross-service issues inspect only sanitized inputs/status at the relevant boundary.
4. Fix the demonstrated cause. Reproduce the original case and add a focused regression test when it protects meaningful behavior. Reuse existing test tooling.
If two successive hypotheses fail without new evidence, summarize what was ruled out and change the investigation strategy. Ask only for a specific missing input when progress depends on it. Do not repeat the same searches or checks. Use arch-verification for a consequential completion claim; never pretend a blocked reproduction succeeded.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
