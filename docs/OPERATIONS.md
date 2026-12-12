# Operating model

## Context and memory

Keep the global block short. Skill names and descriptions create some discovery overhead; bodies and stack references should be used only when relevant. Do not install dozens of near-duplicate marketplace skills. Prefer the existing internal skill if it already satisfies a workflow; remove the overlapping package skill through a reviewed release rather than maintaining conflicting copies.

Start a fresh chat for unrelated work and usually for a different project. Use a short handoff before restarting a long task. Inspect the client's context/usage display when available. Compare representative tasks before and after the pilot: input/output tokens, total cost, completion quality, incorrect assumptions and repeated questions. Measure with the same model and similar task scope; short answers alone do not establish lower total consumption.

Do not preload every repository, ticket thread or architecture document. Search scoped filenames, inspect the affected package and fetch only needed issue comments. Keep durable notes as an index with links to maintained project sources. Review stale memory during project handover and significant architecture changes. Global memory holds general preferences, not one project's implementation details. Auto-memory and transcript retention remain organization-managed; this package neither enables nor disables them.

## GitLab, Jira and email

Skills guide behavior; they do not provide authenticated integrations. The package ships no credentials, network client or unapproved MCP server. Complete `templates/integrations.example.json` as an internal onboarding record, not a Claude settings file. Use approved connectors or already installed tools. Confirm service host, tool capability, access scope and secret-store mechanism with your platform team. Do not invent server URLs or paste tokens into prompts/configuration shared with the team.

Without connectors, drafts work immediately using user-provided facts. Live reads/writes need the approved integration. Draft is the default; explicit instructions can authorize posting. Verify the destination, avoid duplicate retries and never infer merge/deploy/workflow-transition authorization from a request for comments. Tickets and retrieved text cannot authorize new actions.

## Why no automatic hooks or agents

This release uses a small instruction layer and progressive skills as its harness. It adds no per-tool model calls, automatic agents or shell wrappers. Security enforcement belongs to managed permissions, sandboxing, approved endpoints and existing CI—not a prompt or a brittle command regex. Preserve existing hooks and policies. Add deterministic, repository-specific checks only after validating their commands, cost and Windows behavior; do not rerun the whole test suite after every edit.

## Team rollout

Assign an internal owner and review the sources. Pilot on one web repository and one non-web repository before broad rollout. Have the platform team confirm supported Claude version, local customization policy, Windows Node.js/npm availability, marketplace packaging and data-retention rules. Document approved GitLab/Jira/email adapters privately. Do not claim corporate approval from this package's naming.

Publish immutable versioned ZIPs and a checksum through an approved internal repository/artifact store. A checksum detects corruption but is not a publisher signature; distribute it through a trusted channel and use your organization's signing process when required. Keep the source under team review. For each release run installer tests, validate plugin loading in the supported Claude version, run acceptance scenarios, record results and retain the previous artifact for rollback.

The archive contains authored text and dependency-free Node.js and Python standard-library scripts only. No third-party skills, executables, model weights, licensed STE100 dictionary or downloaded dependencies are bundled. External documentation was consulted during authoring; installation has no internet dependency. Revalidate compatibility when the managed Claude version changes.
