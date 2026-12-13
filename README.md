# Architect Harness

**A portable, offline-installable working setup for Claude Code across projects and teams.**

Architect Harness combines concise global instructions, focused skills, optional specialist agents, local guardrails and repository intelligence. It helps architects and developers implement, review, validate and communicate changes using their existing approved tools.

**Current implementation: 3.0.0 · Node/npm installation · No runtime npm dependencies · Windows-first deployment**

> **Release status:** 3.0 is implemented on `feature/architect-harness-3`. Stable `main` remains unchanged pending a separate reviewed merge. Feature-branch publication is not a production release or corporate approval. Native Windows and live managed-Claude validation remain pilot requirements.

[Setup](#installation) · [Skills](#skill-catalog) · [Agent guide](#guide-for-claude-and-other-coding-agents) · [Full reference](docs/PACKAGE-REFERENCE.md) · [Validation record](docs/IMPLEMENTATION-3.md) · [Compatibility](docs/COMPATIBILITY.md)

## Purpose

Use one shared Claude setup across multiple repositories while keeping each project's architecture, commands, acceptance criteria and knowledge local to that project.

The harness is the working framework: instructions, routing, installation and checks. Skills are task-specific playbooks. Agents are optional scoped workers. Hooks are small local programs triggered by supported Claude events.

The package supports engineering guidance for HTML, CSS, SCSS, JavaScript, TypeScript, JSX, TSX, React, Next.js, Angular, Vue, SPFx, Java and Rust. Stack guidance respects the versions and tools already present in each repository; it does not install frameworks or language toolchains.

It also covers GitLab merge-request drafts and pipeline diagnosis, Jira updates, professional email drafts, STE100-inspired technical writing, code review, quality gates and compact handoffs.

## What the package contains

| Component | Responsibility | Location |
|---|---|---|
| Global preferences | Concise responses, targeted discovery, proportional work, internal-only skill discovery and memory discipline | [global/CLAUDE.md](global/CLAUDE.md) |
| 16 selectable skills | Engineering, communication, review, verification and advanced workflows | [plugin/skills](plugin/skills) |
| Four optional agents | Architecture, implementation, testing and independent read-only review | [plugin/agents](plugin/agents) |
| Local hooks | Defined access guardrails, advisory JSON validation and compact-resume guidance | [plugin/hooks](plugin/hooks) |
| Repository intelligence | Incremental local symbols, exports and relative dependency navigation | [Intelligence usage](plugin/skills/arch-codebase-intelligence/references/usage.md) |
| Node installer | Preview, installation, preservation, doctor, context reporting and removal | [scripts/manage.mjs](scripts/manage.mjs) |
| Offline audit | Vendored hashes, versions, text budgets, agent tools and hook configuration checks | [scripts/audit.mjs](scripts/audit.mjs) |
| Publishing helper | Non-destructive dual-remote publication of approved main commits and explicit tags | [scripts/publish.mjs](scripts/publish.mjs) |
| Templates | Project context, integration onboarding and checkpoints | [templates](templates) |
| Provenance and tests | Pinned sources, licenses, integrity records and regression checks | [third-party](third-party), [tests](tests) |

The package does **not** include authenticated GitLab/Jira/email connectors, an automatic memory database, a background indexing service, external telemetry or an unapproved proxy. Your organization's existing services and controls provide those integration and enforcement boundaries.

## Installation profiles

| Profile | Skills | Agents | Hooks when enabled | Intended use |
|---|---:|---:|---|---|
| `lean` | 9 | 0 | PreToolUse guardrails | Small discovery footprint; core engineering and communication |
| `standard` — default | 14 | 0 | PreToolUse guardrails | Core skills plus bundled specialist adaptations |
| `architect` | 16 | 4 | Guardrails, JSON validation, compact-resume reminder | Complex work needing selective orchestration or repository intelligence |

Installing the architect profile does not start agents or build an index. Profile selection controls installed capabilities; task complexity and authorization determine which capabilities are used.

The full plugin exposes all architect capabilities. Individual skill uploads contain only their own skill resources. Avoid installing duplicate standalone and plugin copies.

## Installation

### Requirements

- An organization-approved Claude Code installation.
- Approved Node.js **18 or later** and npm; prefer an organization-supported release. Native Windows and Node 18 have not been exercised by this project's recorded tests.
- Git for repository intelligence and publishing.
- No Python on the end-user computer and no dependency download during setup.

Installation is offline; Claude inference and authenticated integrations still need their approved service connectivity. All corporate downloads remain subject to organizational approval.

### Windows: extracted package

Transfer the approved versioned ZIP through an approved channel, compare its SHA-256 with a trusted value, extract it, and open PowerShell **inside the extracted package folder**.

```powershell
npm run verify
npm run setup:preview
npm run setup
npm run doctor
npm run compatibility
```

`verify` applies to the built release ZIP, which contains `SHA256SUMS.json`. A Git clone or hosting provider's automatic source ZIP has no such manifest: run `npm run audit` instead. No `npm install` or `npx` is needed for this route. Use `npm.cmd` if PowerShell blocks the npm script shim.

Restart Claude Code and confirm the installed skills and hooks appear in the managed client's configuration. Start with `/arch-onboarding`. `doctor` verifies files and hook registration; it cannot prove the client actually loaded them. `compatibility` discovers installed versions and reports missing executables; it does not certify live feature support. See the [pilot checklist](docs/COMPATIBILITY.md).

To select a profile, use the same profile for preview and installation:

```powershell
npm run setup:preview -- --profile architect
npm run setup -- --profile architect
npm run context -- --profile architect
```

Replace `architect` with `lean` for the smaller profile. If hooks are prohibited or unsupported, use the explicit unguarded route:

```powershell
npm run setup:skills-only
```

This defaults to standard. `-- --profile architect` also installs architect skills and agents, but does not register hooks.

### Where configuration goes

Target precedence is explicit `--target`, then `CLAUDE_CONFIG_DIR`, then the home directory's `.claude`, normally `%USERPROFILE%\.claude` on Windows.

```text
Claude user configuration/
├── CLAUDE.md                         # existing content + marked harness block
├── settings.json                     # existing settings + optional owned hooks
├── skills/arch-*/                    # selected skills and their resources
├── agents/arch-*.md                  # architect profile only
├── hooks/architect-harness/          # local hook programs
└── .architect-harness/               # installation state and backups
```

Override the target with `-- --target "C:\approved\claude-home"`. Close Claude during setup/removal and do not run concurrent installers. Do not share machine-local settings or backups with the team.

### Offline npm command installation

The local TGZ installs the command without contacting a public registry:

```powershell
npm install --global --offline --ignore-scripts --no-audit --no-fund .\architect-harness-3.0.0.tgz
architect-harness install --profile architect --guardrails
architect-harness install --profile architect --guardrails --apply
architect-harness doctor
```

The first harness install is a preview. npm installation itself does not configure Claude. Use the extracted ZIP route if the global npm prefix requires elevated permissions. Verify the TGZ using its external checksum; it does not contain the ZIP verification manifest.

### Upgrade, profile change and removal

Remove an older installation with its original package before installing a new version. Profile or guardrail changes also require removal and reinstallation; there is no in-place migration. Keep the original artifact for rollback.

```powershell
npm run remove:preview
npm run remove
```

Removal checks ownership and hashes, restores the original global instructions, removes exact owned hook entries and preserves unrelated settings changes. It refuses to discard edited or missing managed content. Reconcile those edits before retrying. Backups and empty directories may remain.

For the npm command route, run `architect-harness uninstall --apply` before `npm uninstall --global architect-harness`.

## Project onboarding and everyday use

Install globally once. In each workspace, merge verified facts from [CLAUDE.project.md](templates/CLAUDE.project.md) into the project's existing `CLAUDE.md`: supported versions, architecture, actual build/test commands, acceptance requirements and approved internal tools. Do not overwrite project instructions or copy the full manual into them.

Speak to Claude normally, or invoke an installed skill explicitly:

| Example | Relevant capability |
|---|---|
| “Fix this component using the existing patterns and run the relevant tests.” | `arch-engineering` |
| “Review this change and report only actionable defects.” | `arch-code-review` |
| “Check whether this commit satisfies our release criteria.” | `arch-quality-gate` |
| “Diagnose this failed GitLab pipeline.” | `arch-gitlab-pipeline` |
| “Draft a concise Jira update from these verified results.” | `arch-jira` |
| “Write a natural email explaining the delay and next action.” | `arch-writing` |
| “Leave a compact checkpoint so another session can continue.” | `arch-handoff` |
| “Assess this cross-package change and coordinate only the roles needed.” | `arch-workflow`, architect profile |

Standalone invocation uses `/arch-writing`, for example. The plugin uses names such as `/architect-harness:arch-writing`. Actual automatic skill selection depends on the managed Claude client and model. Missing capabilities should be reported, not silently downloaded.

## Skill catalog

**Core** means included in all three profiles. **Specialist** means standard and architect. **Advanced** means architect only.

| Skill | Tier | Purpose |
|---|---|---|
| [arch-engineering](plugin/skills/arch-engineering/SKILL.md) | Core | Minimal sufficient implementation; stack-specific web, SPFx, Java and Rust references |
| [arch-code-review](plugin/skills/arch-code-review/SKILL.md) | Core | Evidence-backed findings; independent review where appropriate; coordinator validation |
| [arch-quality-gate](plugin/skills/arch-quality-gate/SKILL.md) | Core | Measurable criteria and pass/fail/blocked/not-run evidence for the current revision |
| [arch-gitlab](plugin/skills/arch-gitlab/SKILL.md) | Core | MR drafts, review communication and authorized GitLab operations |
| [arch-gitlab-pipeline](plugin/skills/arch-gitlab-pipeline/SKILL.md) | Core | CI configuration review, failure diagnosis and authorized pipeline actions |
| [arch-jira](plugin/skills/arch-jira/SKILL.md) | Core | Factual ticket updates, acceptance criteria and comments |
| [arch-writing](plugin/skills/arch-writing/SKILL.md) | Core | Concise professional emails and optional STE100-inspired procedures |
| [arch-handoff](plugin/skills/arch-handoff/SKILL.md) | Core | Project-scoped memory, revision-aware checkpoints and safe resumption |
| [arch-onboarding](plugin/skills/arch-onboarding/SKILL.md) | Core | Setup, capability selection and internal-only discovery |
| [arch-react-performance](plugin/skills/arch-react-performance/SKILL.md) | Specialist | Targeted React/Next performance guidance adapted from Vercel |
| [arch-react-composition](plugin/skills/arch-react-composition/SKILL.md) | Specialist | React component/API composition adapted from Vercel |
| [arch-ui-design](plugin/skills/arch-ui-design/SKILL.md) | Specialist | UI hierarchy, interaction states and accessible design within existing systems |
| [arch-debugging](plugin/skills/arch-debugging/SKILL.md) | Specialist | Evidence-driven diagnosis adapted from Superpowers |
| [arch-verification](plugin/skills/arch-verification/SKILL.md) | Specialist | Completion claims tied to current evidence; reuse valid checks |
| [arch-workflow](plugin/skills/arch-workflow/SKILL.md) | Advanced | Fast/Standard/Architect routing and selective coordinator-led execution |
| [arch-codebase-intelligence](plugin/skills/arch-codebase-intelligence/SKILL.md) | Advanced | Bounded local symbol, export and dependency queries |

## Execution workflows and agents

| Workflow | Trigger | Execution |
|---|---|---|
| Fast | Small, clear, reversible change | Direct work and the relevant lightweight check |
| Standard | Bounded feature or bug fix | Observable criteria, focused implementation and targeted verification |
| Architect | Cross-package impact, ambiguity, security/data changes or migration | Main conversation coordinates only useful, authorized specialists |

The coordinator owns acceptance criteria, scope, evidence and the final result. It supplies bounded context to workers, avoids concurrent edits to the same files and validates review findings before accepting fixes. If independent review is unavailable, self-review must be labelled honestly.

| Agent | Tools | Responsibility |
|---|---|---|
| `arch-architect` | Read, Glob, Grep | Read-only constraints and tradeoffs |
| `arch-implementer` | Read, Glob, Grep, Edit, Write, Bash | Assigned implementation and authorized checks |
| `arch-tester` | Read, Glob, Grep, Bash | Existing approved test commands and acceptance evidence |
| `arch-reviewer` | Read, Glob, Grep | Independent read-only findings; no shell or edits |

No agent receives a delegation tool, MCP wildcard or permission bypass. Test commands can still produce artifacts; a tester's shell access is not read-only. Installing these definitions does not authorize external writes or automatic fan-out.

## Hooks and security boundaries

| Event | Behavior | Availability |
|---|---|---|
| `PreToolUse` | Blocks defined direct credential/control-file operations; asks about recognized risky commands and web requests | All profiles when guardrails are enabled |
| `PostToolUse` | Advisory strict-JSON parsing after relevant edits; silent on success | Guarded architect / full plugin |
| `SessionStart` with `compact` | Short reminder to revalidate checkpoint, revision and evidence | Guarded architect / full plugin |

Hook programs make no model/network calls and retain no transcript logs. JSON validation is bounded, excludes protected/hidden/generated paths and symlinks, and skips common tsconfig/jsconfig JSONC conventions. It does not run project scripts, validate application behavior or undo edits.

Guardrail matching is deliberately limited. It is not a sandbox, a complete shell parser, universal secret detection or a generic MCP-write filter. A missing/unsupported/disabled hook may not run. Organization-managed permissions, network controls, CI and approvals remain the enforcement boundary. See [exact coverage and gaps](docs/PACKAGE-REFERENCE.md#9-guardrails-enforced-behavior-versus-guidance).

## Repository intelligence

The architect profile includes a lightweight Node/Git navigation index inspired by Graphify's general concepts. It stores source hashes, symbols, exports and relative dependency metadata—not source snippets—in an ignored repository-local directory.

Before indexing, add `.architect-harness-intelligence/` to an approved project `.gitignore` or local Git exclude file. The tool refuses tracked or non-ignored state. From the target repository root, use the actual installed skill path:

```powershell
$indexer = Join-Path $HOME '.claude\skills\arch-codebase-intelligence\scripts\intelligence.mjs'
node $indexer index
node $indexer status
node $indexer query Widget --limit 10
node $indexer query --affected src/widget.ts --limit 20
```

Adjust the path if `CLAUDE_CONFIG_DIR`, a custom target or plugin installation is used. Indexing is explicit; there is no background scanner.

- Reuses unchanged per-file metadata and prunes removed files; re-reads eligible files to detect dirty edits.
- Refuses stale queries and reports skipped or omitted metadata.
- Limits indexing to tracked supported source files; excludes recognized sensitive/generated/vendor paths and symlinks.
- Caps files, input size, metadata and query output; query responses remain below 16 KiB with truncation flags.
- Optional `index --typescript` loads an **existing trusted** project TypeScript compiler. It executes that compiler's code; it never installs one.

This is approximate navigation, not a complete call graph or proof of unaffected code. Alias resolution, computed imports and full language binding are unsupported. Filename exclusions do not detect every secret; symbol names and paths can themselves be confidential. Confirm results in current source. Read [usage, limits and retention](plugin/skills/arch-codebase-intelligence/references/usage.md) before use.

## Context, tokens and memory

Load relevant guidance progressively: one applicable skill and at most two initial references, then expand when evidence requires it. Use bounded searches, concise output, valid prior test results and proportional delegation. A long README is a reference—not content to inject into every session.

| Static measure | 3.0 value |
|---|---:|
| Global instruction text | 2,505 characters; about 627 character/4 tokens |
| Standard skill discovery | About 469 character/4 tokens |
| Architect skill discovery | About 534 character/4 tokens |
| Architect agent discovery | About 81 additional character/4 tokens |

Global text is about 13% smaller than 2.1. These are source-text estimates, **not measured billing savings**. Run `npm run context -- --profile architect` to inspect current overhead. The audit retains the 3,600-character global, 2,200-character per-skill and 2,500-character combined skill-discovery budgets, plus a 600-character agent-description budget.

Use [checkpoint.md](templates/checkpoint.md) at phase boundaries or before compaction. Keep verified decisions and pointers project-local; do not retain credentials, customer records or raw conversations. On resume, verify the branch, revision, dirty paths and evidence freshness. The package does not enable auto-memory or control transcript retention.

## Enterprise distribution and source provenance

**Runtime skill discovery is internal-only:** installed capabilities first, then the approved internal marketplace. No public marketplace search, installation or fallback. Dependencies must come through approved internal Nexus channels; the harness adds no runtime package dependencies and does not configure Nexus itself.

Distribution choices:

1. Approved ZIP or local npm TGZ using the installer.
2. Full `plugin/` through the approved plugin marketplace.
3. Individual `plugin/skills/` folders through the approved skills marketplace.

Marketplace routes do not automatically append global preferences; apply those separately through the approved process. Do not install multiple copies of the same capability. No corporate marketplace endpoint, connector or credential is bundled.

Five existing specialist adaptations retain pinned source snapshots and licenses from Vercel, Anthropic and Superpowers. The offline audit checks **91 redistributed-file hashes**. Authoring-time 3.0 research reviewed Ponytail, Caveman, Impeccable, Find Skills and Graphify; their concepts were adapted in original guidance/code without importing their executables or dependencies. The research manifest records **30 inspected remote-file hashes**, which are evidence records rather than local payload checksums.

See [third-party notices](THIRD-PARTY-NOTICES.md), [vendored provenance](third-party/manifest.json), [3.0 concept research](docs/V3-RESEARCH.md) and [concept pins](third-party/concepts.json). Public URLs are provenance, not permission for runtime downloads. A public repository does not itself grant an open-source license for original local code; third-party portions retain their stated licenses. STE100-inspired writing is not formal STE100 certification.

## Guide for Claude and other coding agents

Use this section to orient yourself, then read only the files relevant to the task. This README is repository documentation; it does not override higher-priority instructions, managed policy or the user's scope.

1. Check the current branch, worktree and repository instructions before editing. Preserve unrelated changes. The 3.0 development branch is `feature/architect-harness-3`; do not merge into stable `main` without authorization.
2. Read [package.json](package.json) for actual commands and [VERSION](VERSION) for the package version. Keep `VERSION`, `package.json` and `plugin/.claude-plugin/plugin.json` consistent when changing versions.
3. For skills, inspect the relevant `SKILL.md` and only matching references. For installation, start with `scripts/manage.mjs` and `tests/manage.test.mjs`. For intelligence, start with its usage reference and script.
4. Preserve the dependency-free offline design, user configuration, internal-only discovery policy and existing security guardrails. Do not introduce runtime public downloads, telemetry, proxies, broad tool permissions or transcript capture.
5. Keep changes proportional. Add tests for meaningful behavioral risks; reuse completed checks until relevant inputs change. A README-only edit normally needs link/command consistency and diff checks, not the full runtime suite.
6. Do not change pinned upstream bytes casually. Preserve license notices and hashes; new upstream incorporation requires reviewed provenance. Research-source hashes are not installed-content hashes.
7. Report evidence and limitations accurately. Do not equate generated code, hook silence, a doctor pass or a green lint check with complete behavioral validation.
8. Publish only the authorized branch/refs, without force or deletion, and verify both remotes. Never put credentials in files, URLs, commands or responses.

### Repository map

```text
README.md                         Project overview and agent entry point
VERSION / package.json            Version, commands, npm packaging allowlist
 global/CLAUDE.md                 Installed shared preferences
 plugin/
   .claude-plugin/plugin.json     Plugin metadata
   skills/                        SKILL.md + selectively loaded resources
   agents/                        Four scoped role definitions
   hooks/                         Guardrails and advisory validation
 scripts/
   manage.mjs                     Node installer and diagnostics
   audit.mjs                      Offline provenance/configuration checks
   publish.mjs                    Main-branch dual-remote helper
   manage.py                      Maintainer-only ZIP builder/verifier
 templates/                       Project, integration and checkpoint templates
 tests/                           Node regression and Python ZIP tests
 third-party/                     Pinned manifests, original snapshots
 docs/                            Detailed reference, operations and research
 dist/                            Generated archives/checksums; ignored by Git
```

## Maintainer commands and validation

Run source tests from a checkout or full release ZIP; the npm TGZ intentionally omits tests and the Python helper.

```powershell
npm test
npm run audit
npm run context -- --profile architect
npm run compatibility
```

Build offline distributions after reviewing source inputs:

```powershell
npm pack --offline --ignore-scripts --pack-destination dist
```

Maintainers with Python can additionally run:

```text
python3 -m unittest discover -s tests
python3 scripts/manage.py package
```

Ensure `dist/` exists before npm packaging. The ZIP builder creates it when needed. Generated artifacts are not committed or automatically uploaded as hosting-provider release assets. Bundled checksums detect changes but do not authenticate the publisher; compare against a trusted checksum or approved signing process.

**Recorded 3.0 validation:** 41 Node tests, two ZIP-builder tests, 91 vendored hashes, and offline ZIP/TGZ installation checks across all profiles passed on macOS/Node 24.14.1. Checks included actual registered JSON-hook execution, doctor, removal and preservation of original settings/global bytes. Independent read-only review findings were addressed. See the [implementation record](docs/IMPLEMENTATION-3.md).

**Still unverified:** native Windows, Node 18, actual managed-Claude hook/agent loading, real TypeScript compiler versions and internal marketplace/Nexus integration. The authoring environment had no Claude executable. The compatibility probe reports Windows npm-shim limitations and requests manual version verification where necessary; it does not invent a certified version.

## GitHub and GitLab publishing

One local workspace connects to two repositories:

| Remote | Role | Repository |
|---|---|---|
| `origin` | Primary source of truth | [GitHub](https://github.com/sridharkumaresan/functions-ai-harness-skills-package) |
| `gitlab` | Secondary distribution | [GitLab](https://gitlab.com/sridharkumaresan/functions-ai-harness-skills-package) |

After approved changes are merged into clean `main`:

```sh
git push origin main
git push gitlab main
```

Or use the helper, which checks histories, publishes captured refs and reports each remote separately:

```sh
npm run publish:both
# Optional: include an existing approved release tag
npm run publish:both -- v3.0.0
```

The tag example does not create or imply an existing 3.0 release. The helper intentionally refuses feature branches. For the current review branch, publish explicitly:

```sh
git push origin feature/architect-harness-3
git push gitlab feature/architect-harness-3
```

Verify the intended branch SHA on both servers using `git ls-remote`. A partial failure does not roll back the successful remote; inspect remote state and retry only after resolving access/history differences. Use approved credential management, never token-bearing URLs. See [operations](docs/OPERATIONS.md#dual-remote-publishing) for tags, authentication and recovery.

## Documentation index

| Document | Read when you need… |
|---|---|
| [Complete package reference](docs/PACKAGE-REFERENCE.md) | Exact behavior, installation semantics, limits and architecture |
| [Operating practices](docs/OPERATIONS.md) | Maintenance, publishing, rollout and recovery |
| [Compatibility and pilot record](docs/COMPATIBILITY.md) | Client/runtime expectations and outstanding validation |
| [Acceptance scenarios](docs/ACCEPTANCE.md) | Team pilot and behavior checks |
| [3.0 implementation record](docs/IMPLEMENTATION-3.md) | Milestones, review findings, test evidence and limitations |
| [3.0 concept research](docs/V3-RESEARCH.md) | Upstream implementation/license review and adaptation decisions |
| [Earlier public-skill research](docs/PUBLIC-SKILLS-RESEARCH.md) | Selection rationale for the five bundled specialist adaptations |
| [Official source references](docs/SOURCES.md) | Claude contracts consulted during development |
| [Third-party notices](THIRD-PARTY-NOTICES.md) | Licensing and redistribution details |
