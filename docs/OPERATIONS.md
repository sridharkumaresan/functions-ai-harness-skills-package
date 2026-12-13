# Operating practices — 3.0.0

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

## Dual-remote publishing

Maintain one local workspace. GitHub `origin` is primary; GitLab `gitlab` is secondary distribution. Develop on feature branches, review and test changes, then merge into stable `main`. Repository synchronization does not upload ZIP/TGZ release assets; keep the existing packaging and approved artifact-distribution process. Corporate downloads remain subject to organizational approval.

Check `git remote -v`. Expected URLs:

- `origin`: `https://github.com/sridharkumaresan/functions-ai-harness-skills-package.git`
- `gitlab`: `https://gitlab.com/sridharkumaresan/functions-ai-harness-skills-package.git`

On another workspace, add the secondary remote only if absent with `git remote add gitlab https://gitlab.com/sridharkumaresan/functions-ai-harness-skills-package.git`. Validate an existing remote instead of replacing it. Keep `main` tracking `origin/main`.

Publish approved commits with `git push origin main`, then `git push gitlab main`. Alternatively, from the source checkout run `npm run publish:both`. This dependency-free Node/Git command requires a clean `main`, fetches both remotes, checks fast-forward ancestry and push access, then publishes and verifies the same captured commit. It reports each remote separately and exits nonzero on failure. If primary publication fails, secondary publication is skipped. The command does not run tests or imply approval; perform the release checks above first.

Tags are explicit: `npm run publish:both -- v3.0.0` publishes an already-created release tag alongside main. Only tags pointing to commits contained in main are accepted, and conflicting remote tags stop preflight. No tags are created automatically. Manual equivalent: `git push origin tag v3.0.0`, then `git push gitlab tag v3.0.0`. Do not use `--mirror`, force-push or bulk tag deletion. Feature branches are not automatically copied.

For verification, run `git fetch origin` and `git fetch gitlab`, then `git rev-parse main origin/main gitlab/main`; all three should match the intended release commit. Use `git ls-remote origin refs/heads/main` and `git ls-remote gitlab refs/heads/main` for direct server confirmation. Compare selected tag refs in the same way. Investigate divergence with `git log --left-right --oneline origin/main...gitlab/main`; reconcile through review before retrying.

Pushes across servers are not transactional. If GitHub succeeds and GitLab fails, keep the successful primary commit, resolve GitLab access/history, verify the intended SHA and retry `git push gitlab main` (and the explicit tags), or rerun the helper. Never reset or delete the successful publication to hide partial failure. A timeout may occur after acceptance: read server refs before retrying. Per-remote atomic pushes keep that remote's selected branch/tag updates together.

For HTTPS authentication, use an approved OS credential manager (Git Credential Manager on Windows or Keychain on macOS). Authenticate each host separately. If access is denied, run `git push --dry-run gitlab main` interactively in your terminal and complete the credential-manager sign-in; if a token is required, use a minimally scoped token with repository write access through the secure prompt. Never put tokens in URLs, files, shell arguments or chat. Check repository membership, token expiry, SSO requirements and protected-branch permissions. Public read access alone does not prove write access. The helper disables terminal prompts and reports authentication failures; it does not change credential settings or visibility.


## Architect adoption

The optional architect profile adds scoped agents, workflow routing, local indexing and advisory validation/resume hooks. Use `npm run setup -- --profile architect` only after removal of an older installation. No agents or index run at setup. Pilot the actual managed Windows/Claude version using COMPATIBILITY.md; `npm run compatibility` reports missing executables honestly. Keep lean/standard for ordinary work. Explicitly invoke repository indexing only when it answers a cross-file question better than targeted search.

Development of 3.0 is on feature/architect-harness-3. The main-only publishing helper intentionally refuses feature branches. Publish this review branch explicitly to both remotes; do not merge, create production tags or replace stable main until separately approved. Corporate distribution approval remains required.
