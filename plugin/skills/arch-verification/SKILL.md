---
name: arch-verification
description: Verify consequential implementation, bug-fix or release claims against current evidence before reporting completion.
---

Adapted from Jesse Vincent's MIT-licensed Superpowers verification-before-completion; see LICENSE.txt and the packaged original. This version avoids rerunning unchanged checks on every message.
Identify the evidence that actually supports the claim: relevant test outcome, build exit status, reproduction or remote state. Run the appropriate check against the final changed state, read the exit status and relevant diagnostics, and state the result accurately. A passing lint check is not a passing build; a passing targeted test does not prove the entire suite.
Reuse evidence already obtained after the last relevant change in this session. Rerun only after relevant edits, new failures, environmental changes or an explicit request. Do not load every log or run a whole suite for a text-only edit.
Distinguish passed, failed, not run and externally blocked checks. State material gaps before committing or publishing. This instruction does not authorize a commit, push, merge, deployment or external post. Report completion briefly with the evidence and remaining limitation; never infer runtime success from the existence of code.

Map each completion claim to an acceptance criterion and evidence for its revision. A review finding is a hypothesis until its trigger and consequence are validated. Do not equate an automated hook passing with behavioral or deployment success.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
