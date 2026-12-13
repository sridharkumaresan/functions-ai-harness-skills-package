# Operating practices — 2.1.0

Start with the README setup and `/arch-onboarding`. Use standard for access to the five reviewed public skill adaptations, or lean for the nine local skills. Keep one distribution route installed; do not duplicate skills and hooks through a plugin and user-level setup.

## Context and memory

Use a short project CLAUDE.md for verified commands and architecture. Keep stack details in conditional references. Start a fresh chat for unrelated projects and use a compact handoff for long work. The package's context report estimates static text overhead; it does not inspect live conversation tokens or billing. Compare real task usage and correctness before claiming savings. Memory guidance does not configure an automated second brain or retention service.

## Guardrails

npm setup now adds one local PreToolUse hook while preserving existing settings. It makes no model/network calls and logs no tool inputs. It blocks a defined set of direct secret/control-file operations and requests confirmation for recognizable risky shell commands and web tools. Read the exact scope and gaps in PACKAGE-REFERENCE.md. Shell heuristics and model instructions are not a sandbox. Managed permissions, network controls and existing CI remain the enforcement boundary.

Use `setup:skills-only` when hooks are unsupported or prohibited. Do not work around managed controls. `doctor` checks installed hashes and registration, not actual Claude enforcement. Verify hook launch and behavior on the organization's Windows/client version; command-plus-args support and the recorded Node executable path must work there.

## Integrations and communications

GitLab, Jira and email connections remain separate approved tools. The integration template is documentation, not live configuration. Resolve correct hosts, scope, auth storage and capabilities through the platform team; never include real credentials in this public repository. Draft unless a write is requested, verify its destination and check for duplicates after timeouts. No generic MCP-write guard is included.

## Release process

1. Review local changes and any pinned upstream changes, including licenses and instruction scope.
2. Run `npm test`, `npm run audit`, `npm run context`; maintainers also run Python packaging tests.
3. Build TGZ with `npm pack --offline --ignore-scripts --pack-destination dist` and full ZIP with `python3 scripts/manage.py package` from a clean reviewed tree.
4. Verify checksums and perform temporary-target install/doctor/uninstall smoke checks.
5. Pilot native Windows, Claude skill routing and hook enforcement before organizational rollout.
6. Publish immutable versioned artifacts through the approved channel; preserve the old release for rollback.

The release includes third-party documentation under its licenses; see THIRD-PARTY-NOTICES.md for the Vercel license-note caveat. It includes no third-party executable and no organizational marketplace data. Updates do not auto-download on user machines. The public repository does not imply an open-source license for original local code or corporate approval.

Skill discovery is internal-only. Use installed skills first, then the approved internal catalog; report unavailable access without public fallback. Upstream URLs are provenance only. Use arch-code-review for defects, arch-quality-gate for evidence-based readiness and arch-gitlab-pipeline for CI diagnosis. Actual required checks and merge/deployment restrictions remain enforced by project CI and organization policy.
