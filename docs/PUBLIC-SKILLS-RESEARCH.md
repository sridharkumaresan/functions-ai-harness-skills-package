# Public skill selection — reviewed 2026-12-12

## Selection method

We used the public skills.sh directory as a popularity signal and inspected primary upstream source archives for suitability. Install counts are directory-reported, time-sensitive and not independently audited. They are not security, correctness or unique-user counts. We selected a small useful group rather than claiming a definitive ranking of all skills.

The downloaded archives were pinned to commits, read as data, and not executed. Only selected documentation and licenses entered the release. The package uses local adapted entrypoints; the original upstream entrypoints remain available for comparison. The source archive downloads occurred during package authoring, not during installation on the work computer.

## Selected

| Upstream skill | Observed public signal | Fit and adaptation |
|---|---|---|
| Anthropic frontend-design | skills.sh leaderboard displayed approximately 1.2M installs | New UI and deliberate redesign. Preserve enterprise branding; avoid generic aesthetic replacement and mandatory extra design exercises. |
| Vercel react-best-practices | Leaderboard displayed approximately 983.9K installs | React/Next performance. Retain individual rules; omit the large compiled guide and use a small router. |
| Vercel composition-patterns | Skill page displayed approximately 503.7K installs | Reusable React component architecture. Explicit React-version gating. |
| Superpowers systematic-debugging | Leaderboard displayed approximately 373.9K installs | Stack-independent investigation. Remove credential/environment examples and mandatory companion-skill dependency. |
| Superpowers verification-before-completion | Skill page displayed approximately 314.1K installs | Evidence-backed results. Reuse checks valid for the final state instead of rerunning every message. |

Popularity sources:
- https://www.skills.sh/
- https://www.skills.sh/vercel-labs/agent-skills/vercel-composition-patterns
- https://www.skills.sh/obra/superpowers/verification-before-completion

Primary source repositories:
- https://github.com/anthropics/skills
- https://github.com/vercel-labs/agent-skills
- https://github.com/obra/superpowers

Exact downloaded commits and per-file hashes: [manifest](../third-party/manifest.json). License details: [third-party notices](../THIRD-PARTY-NOTICES.md).

## Considered, not bundled in this release

- **Full Superpowers framework:** its all-session workflow and companion dependencies would add process and context beyond the selected tasks. We use two adapted skills, not the full plugin.
- **find-skills / automatic skill installers:** online discovery is useful during maintenance, but automatic internet installation conflicts with the intended offline work-computer setup.
- **Browser and deployment automation bundles:** add tools, authentication or external side effects. The package does not need them merely to guide coding work. No deployment skill is installed.
- **Angular's official angular-new-app:** its source declares internet access and CLI dependencies. Existing-project engineering guidance remains available; no online scaffolder is bundled. https://github.com/angular/skills/blob/main/angular-new-app/SKILL.md
- **Angular angular-developer:** identified as a primary-source candidate but not fully reviewed, pinned or bundled in this release. https://github.com/angular/skills/blob/main/angular-developer/SKILL.md
- **vuejs-ai/vue-best-practices:** useful candidate, but its broad activation and Composition API defaults need a dedicated compatibility review for existing Options API projects. Not bundled or represented as audited. https://github.com/vuejs-ai/skills/blob/main/skills/vue-best-practices/SKILL.md
- **Rust community bundles:** identified but not promoted as official or reviewed. Existing Rust guidance plus debugging and verification covers the initial workflow; there is no imported Rust skill in this release. https://github.com/full-stack-skills/rust-skills
- **Java/SPFx public specialists:** not selected. Existing locally authored references remain; we do not claim public specialist coverage for these technologies.

The resulting scope is intentionally explicit: five imported skill adaptations, not a comprehensive import for every language. Framework-version-sensitive advice stays conditional. Upstream examples that mention npx, package installation, URLs or hosted services are reference examples, not authorization to run them.

## Maintenance

Review updates manually. Download a new pinned source archive to a temporary location, compare its license and content, inspect changed instructions and links, update local adaptations and hashes, run the offline audit and behavior tests, and publish a new version. Never change the pin or refresh snapshots automatically at session start. Keep old versions for rollback.
