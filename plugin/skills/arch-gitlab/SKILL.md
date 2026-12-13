---
name: arch-gitlab
description: Draft GitLab merge requests and actionable review comments, or perform explicitly requested GitLab operations through approved tools.
---

Resolve repository, branch, MR and requested operation from the task and approved GitLab tooling. Fetch only the relevant diff and discussion. Never assume GitHub commands work for GitLab.
MR draft: explain the problem and resulting behavior, then validation and material risk. Include issue links only when verified. Follow the repository template.
Review comment: identify file/line, concrete trigger, consequence and suggested fix. Omit speculative or cosmetic findings unless requested. Distinguish blockers from suggestions.
Drafting does not authorize posting, pushing or merging. For an explicit write, verify destination and exact intended content; use available approved connector or installed authenticated CLI. Never put tokens in command arguments or logs. If tools are unavailable, return a ready-to-paste draft and say it was not posted.
Before retrying a timed-out write, read the destination to check whether it succeeded. Stop if the outcome remains ambiguous; do not create duplicate comments.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
