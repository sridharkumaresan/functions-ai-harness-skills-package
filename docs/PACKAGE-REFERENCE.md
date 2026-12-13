# Architect Harness 3.0.0 — Complete Reference

Reviewed 2026-12-13. This is the current implementation reference; [README](../README.md) is the short setup guide. The intended environment is organization-provided Claude Code on Windows, used by architects and developers across repositories. No corporate approval, formal STE100 certification or guaranteed token reduction is implied.

## 1. Architecture and scope

The package combines a small global `CLAUDE.md` block, selectable local skill folders, five public skill adaptations, local command hooks, an optional agent/index layer, an installer, provenance validation and operational guidance. It is not a model, independent agent service, authenticated integration layer or automatic second-brain database.

```text
Organization-managed permissions, endpoint policy and sandbox
  └─ User-level Claude preferences and selected skill descriptions
      └─ Task-specific skill body
          └─ Only the relevant stack/rule reference
              └─ Existing repository tools and approved integrations

PreToolUse event → local Node hook → no decision / ask / deny
Installer → provenance audit → preview → backups → files + optional hook entry
```

The diagram shows behavior and installation flow, not instruction precedence or a security guarantee. Managed configuration remains authoritative. The package neither changes permission mode nor supplies broad tool allows.

## 2. Runtime and dependencies

- Organization-approved Claude Code installation; the hook requires a client supporting command hooks with `args` (documented in the official reference consulted on the review date).
- Approved Node.js >=18 and npm. This is a code compatibility declaration; use an organization-supported Node release. Actual development tests ran on Node 24.14.1/npm 11.11.0 on macOS.
- No npm or pip dependencies for end-user installation, no lifecycle installer scripts, no internet requests from the installer or hook.
- Python 3.9+ is used only by maintainers to build full ZIPs. The Python helper cannot install or uninstall.
- Claude inference and live integrations still require the approved services and connectivity.
- No administrator rights normally needed for the ZIP route. Global npm prefix permissions vary.

## 3. Skill catalog

| Skill | Source | Trigger and purpose |
|---|---|---|
| arch-engineering | Local | Repository implementation/review; conditional web, SPFx, Java, Rust references |
| arch-gitlab | Local | MR drafts, actionable reviews and explicitly authorized operations |
| arch-jira | Local | Evidence-based updates, acceptance criteria and authorized comments |
| arch-writing | Local | Natural emails; optional STE100-inspired technical wording |
| arch-handoff | Local | Compact continuation notes and project-scoped durable-memory guidance |
| arch-code-review | Local | Scoped findings with evidence, severity and actionable corrections |
| arch-quality-gate | Local | Readiness assessment tied to current revision and required checks |
| arch-gitlab-pipeline | Local | CI configuration review, failure diagnosis and authorized pipeline operations |
| arch-onboarding | Local | Setup guidance, choosing relevant skills and explaining limitations |
| arch-react-performance | Adapted Vercel | React/Next bottlenecks; select matching individual performance rules |
| arch-react-composition | Adapted Vercel | Reusable component APIs, providers, compound components and variants |
| arch-ui-design | Adapted Anthropic | New UI or deliberate redesign; preserve existing design-system constraints |
| arch-debugging | Adapted Superpowers | Reproduce, trace, test a hypothesis, fix and verify without speculative loops |
| arch-workflow | Original, architect profile | Proportional routing, coordinator-owned criteria and selective delegation |
| arch-codebase-intelligence | Original, architect profile | Incremental local symbols, exports and relative dependency navigation |
| arch-verification | Adapted Superpowers | Evidence supporting consequential success claims; reuse still-valid checks |

Standard installs fourteen skills; lean installs the nine original local skills. Architect adds arch-workflow and arch-codebase-intelligence (sixteen skills total), four tool-scoped agents and a validation hook script. Registration is controlled by --guardrails: lean/standard register PreToolUse; architect also registers PostToolUse and SessionStart(compact). The full plugin exposes all sixteen skills, four agents and three hook events; it has no profile switch.

Standalone skill names are `/arch-writing`, etc. Plugin names are `/architect-harness:arch-writing`, etc. Use one route to avoid duplicates. Skills may be selected by Claude when relevant; actual model behavior must be evaluated in the managed client.

## 4. Technology coverage

`arch-engineering` covers HTML, CSS, SCSS, JavaScript, TypeScript, JSX, TSX, React, Next.js, Angular, Vue, SPFx, Java and Rust using short local references. “tx” is ambiguous and is not assumed to be a separate supported language.

Imported specialists add React/Next performance, component architecture, visual design, and stack-independent debugging/verification. This release does not claim imported Java, Rust, SPFx, Angular or Vue specialists. Research candidates and reasons for not importing them are documented in [PUBLIC-SKILLS-RESEARCH.md](PUBLIC-SKILLS-RESEARCH.md).

Version checks matter: React 19 guidance must not be applied to older React or SPFx projects; Next-specific behavior depends on router/runtime versions. Upstream code examples may mention dependencies or external URLs. Those are examples, not permission to install or fetch anything.

## 5. Public sources, licensing and modifications

Five selected public skills come from three commit-pinned archives. No organizational marketplace was accessed. No third-party executable, full plugin or hook was imported.

| Upstream repository | Pinned commit | Selected content |
|---|---|---|
| vercel-labs/agent-skills | 18e8440f8e9eebe072fe1617bf19af957e942a97 | react-best-practices and composition-patterns |
| anthropics/skills | c82f95bc9d46711013adb11f692bcd915f559ce0 | frontend-design |
| obra/superpowers | 522986dabe61efd8bee711a6ffe30df679cf6195 | systematic-debugging and verification-before-completion |

Vercel and Superpowers portions declare MIT; Anthropic's selected skill includes Apache-2.0 terms. See [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md), especially the Vercel snapshot's lack of a standalone license/copyright notice. Each installed derivative includes a license file. No license for the original local package code has been selected merely by publishing a public repository.

Local entrypoints are explicitly adapted. Original entrypoints and Vercel's license-declaring README are stored in `third-party/snapshots/`; selected runtime rule/reference files and licenses have SHA-256 records in `third-party/manifest.json`. The runtime entrypoints themselves remain ordinary reviewed local source, not unchanged upstream files.

Adaptations narrow activation, avoid reading compiled guides, respect enterprise branding and installed versions, remove mandatory unavailable companion skills, avoid environment/secret dump examples and prevent unnecessary repeated verification. Source snapshots are audit material, not installed global instructions. Git attributes preserve byte-exact upstream files on Windows; upstream whitespace is retained deliberately for hash consistency. No upstream code was executed during import.

## 6. File layout

```text
README.md / VERSION / package.json / .gitignore / .gitattributes
THIRD-PARTY-NOTICES.md
  docs/
    PACKAGE-REFERENCE.md / PUBLIC-SKILLS-RESEARCH.md
    OPERATIONS.md / ACCEPTANCE.md / SOURCES.md
  global/CLAUDE.md
  plugin/
    .claude-plugin/plugin.json
    hooks/hooks.json / guardrails.mjs / validation.mjs
    agents/arch-{architect,implementer,tester,reviewer}.md
    skills/arch-*/SKILL.md
      references/ or rules/ (where applicable)
      LICENSE.txt (imported derivatives)
  third-party/manifest.json
    snapshots/<adapted-skill>/SKILL.md
  scripts/manage.mjs / audit.mjs / publish.mjs / manage.py
  templates/CLAUDE.project.md / integrations.example.json / checkpoint.md
  tests/manage.test.mjs / guardrails.test.mjs / test_manage.py
  dist/ (generated, excluded from Git)
```

Global setup installs a preference block, selected skill contents and `hooks/architect-harness/guardrails.mjs`. It writes its state and needed backups under `.architect-harness/`. Guarded setup adds one owned `PreToolUse` group in user `settings.json`. The full manual, source snapshots and development tests are not loaded into Claude's global context.

The npm TGZ uses an explicit allowlist: Node installer/audit, global instructions, plugin, templates, docs, version, README, notices and provenance/snapshots. Tests and Python helper are included only in the source/full release ZIP. The full ZIP builder uses selected files/directories and excludes Git metadata, distributions and Python caches; it rejects obvious secret/generated files within included directories. Review clean build inputs; this is not a secret scanner.

## 7. Setup, profiles and command reference

The README provides PowerShell examples. From a trusted extracted release ZIP:

```powershell
npm run verify
npm run setup:preview
npm run setup
npm run doctor
npm run context
```

These commands do not need `npm install`. Use `npm.cmd` if PowerShell blocks its script shim. `npm run verify` requires the full release ZIP's generated manifest. A clone or GitHub-generated source ZIP has no such manifest; use `npm run audit` there.

| Command | Behavior |
|---|---|
| `npm run setup:preview` | Standard profile, guardrails enabled, dry run |
| `npm run setup` | Standard profile, guardrails enabled, applies changes |
| `npm run setup -- --profile lean` | Nine local skills plus guardrail registration |
| `npm run setup -- --profile architect` | Sixteen skills, four agents and all three hook events |
| `npm run compatibility` | Probe local Git/Claude/Node versions; live feature pilot still required |
| `npm run setup:skills-only` | Standard skills without hook registration |
| `npm run remove:preview` / `npm run remove` | Check then remove managed configuration |
| `npm run doctor` | Check installed file hashes and exact hook registration |
| `npm run context` | Approximate source global/entrypoint/description text overhead |
| `npm run audit` | Check pinned provenance hashes, licenses, entrypoint budgets and versions |
| `npm test` | Run Node installer and hook tests |
| `npm pack --offline --ignore-scripts --pack-destination dist` | Build local TGZ, no registry publication |
| `python3 scripts/manage.py package` | Maintainer full ZIP build |

The direct command supports `install`, `uninstall`, `doctor`, `context`, `compatibility` and `verify`. Direct `install` defaults to dry-run, standard profile and **no hook registration**. Add `--apply`, `--guardrails`, `--profile lean` as appropriate. npm setup scripts deliberately include `--guardrails`.

Target resolution: explicit `--target`, then nonempty `CLAUDE_CONFIG_DIR`, then OS user-home `.claude`. For npm scripts pass arguments after `--`, for example `npm run setup -- --target "C:\approved\claude-home"`. Use the same target for removal.

Local TGZ installation registers the executable with `npm install --global --offline --ignore-scripts --no-audit --no-fund .\architect-harness-3.0.0.tgz`. Then explicitly run `architect-harness install --guardrails --apply`. Use the external TGZ checksum; its contents do not include the full ZIP's verification manifest. If the global prefix needs elevated rights, use the extracted ZIP route.

## 8. Installer behavior and recovery

Every install/preview first runs the package's offline provenance/budget audit. Then it checks destinations and existing ownership, refuses linked destinations and collisions with managed skill files, and rejects an untracked global marker block. A same-version reinstall verifies recorded hashes and requires the same profile/guardrail selection. Different versions or profile choices require removal first.

Existing global `CLAUDE.md` bytes are backed up and preserved, with the marked package block appended. Writes use temporary files and rename. The state record includes the version, profile, file hashes, original-file presence and, for guarded installs, owned event/entry pairs plus original settings bytes (legacy single-entry records remain readable). Backups are local configuration data and must not be committed or shared.

Guarded setup parses existing settings, preserves unrelated fields and hook groups, and appends exact-owned groups for the selected profile. It refuses malformed settings or `disableAllHooks: true` in user settings rather than overriding the user's controls. It cannot inspect every managed policy; a successful registration does not prove hook activation. Standalone hook configuration records the local Node executable path and passes the script path as an argument, so spaces need no shell quoting. Moving/removing that Node executable requires reinstalling the registration.

Removal preflights managed hashes and backups. It restores the original global file or removes the new one; removes owned skill files; removes only its exact hook entries; and preserves unrelated settings changes. If remaining settings match the original object, it restores the original bytes. Edited/missing managed files or a modified/missing hook registration stop removal before changes. Empty directories and backups can remain.

There is no inter-process lock, tamper-proof state, crash-recovery journal or full rollback for a mid-removal filesystem failure. Installation attempts rollback on caught errors; power loss and failures during rollback may require restoring backups. Close Claude and avoid concurrent installers. Symbolic-link checks are not protection against a hostile process racing filesystem changes.

For any older release, remove it using its original installer before installing 3.0. Node remains the installer; Python is maintainer packaging only. Preserve personal edits before reconciliation. Keep the old artifact for rollback.

## 9. Guardrails: enforced behavior versus guidance

The bundled hook is a deterministic local Node program. It consumes the tool event JSON from standard input, makes no network/model calls, writes no logs or transcript data, and returns only `ask`, `deny`, or no decision. No decision preserves the existing Claude permission flow; it does not approve a tool.

| Coverage | Implemented behavior |
|---|---|
| Direct Read/Write/Edit/MultiEdit/NotebookEdit | Reject recognized credential paths: `.env` variants except example/sample/template, `.ssh`, `.aws`, `.azure`, `.kube`, `.npmrc`, `.pypirc`, credentials files, common key names and `.pem/.p12/.pfx/.key` |
| Direct writes/edits | Reject paths within `.git`, `.claude` and `.architect-harness` |
| Bash/PowerShell | Request confirmation for recognized common forms of push, hard reset, forced clean, recursive delete, dependency installation/publishing, curl/wget/npx, selected GitLab/GitHub writes and infrastructure apply/delete |
| WebFetch/WebSearch | Request confirmation that the network action is permitted |
| Ordinary recognized tool inputs | Stay silent; keep normal permissions |
| Malformed matching-event input | Return deny without echoing the input |

**Important limits:** shell matching is heuristic, not a shell parser. Aliases, scripts, encoded commands, interpreters and alternate syntax can bypass those heuristics. Direct path checks do not inspect command file access, Grep/Glob contents, MCP filesystem tools, arbitrary data, browser tools or unlisted tools. MCP writes are not generically classified. Credentials at unrecognized filenames are not detected. The hook does not validate test truth, code correctness, recipient identity, company policy or explicit user authorization.

A failed launch, unsupported hook syntax, timeout, managed override, disabled hook or a client/version-specific behavior can defeat enforcement. No fail-closed guarantee is made for failure to launch. The hook does not change sandboxing, permission modes, managed allow/deny rules or endpoint controls. Use organizational controls as the real enforcement boundary and pilot the hook in your actual client.

## 10. Quality workflow and user guidance

Onboarding explains installed capabilities, appropriate skills and the next useful project step. Engineering reads local constraints before edits. Debugging uses evidence rather than stacked speculative fixes. Verification requires evidence for the final changed state but reuses evidence that is still valid. GitLab/Jira/email skills draft unless an external action was requested and an approved tool is available.

These process rules are model instructions, not deterministic proof. The hook cannot ensure that all tests were run or that a generated explanation is true. The final response should separate passed, failed, not-run and blocked checks. Human review and existing repository CI remain necessary where required.

## 11. Context and token consumption

The global block is short, and each skill exposes a narrow description. Bodies and supporting rules are intended to be read selectively. Standard has fourteen skill descriptions; lean has nine; architect has sixteen plus four agent descriptions. The local hook makes zero model calls and emits no context on ordinary actions. It still incurs local process overhead for matched events; block/ask explanations can add small amounts of context.

The release audit enforces source-text budgets: global preferences <=3600 characters, each entrypoint <=2200 characters, and all skill names/descriptions together <=2500 characters. These are deterministic text-size limits, not model-token or billing limits. `context` reports character-count/4 estimates and excludes system prompts, repository instructions, tool schemas, conversation history and reference files read later.

At this release's current content, the global block is approximately 627 tokens and the standard skill names/descriptions approximately 469 by that rough heuristic. Actual tokenizer counts vary. Each body is a separate conditional cost; references can add more. Installing a reference does not itself load all its text into context.

Instructions favor one relevant skill and at most two initial references, bounded searches, no automatic agents, reuse of checks after the last relevant edit and a change of investigation strategy after repeated unproductive attempts. These are proportional defaults; necessary deeper work takes priority. There is no live spend meter, hard token cutoff, automatic compaction daemon or measured savings claim.

Measure total input/output usage, cost, correctness, unnecessary reads and completion quality on representative tasks before and after adoption. A short final answer alone does not establish lower consumption.

## 12. Memory and integrations

The package guides project-scoped memory and handoffs, but does not enable auto-memory, set transcript retention or synchronize facts across projects. The optional repository index is a disposable metadata cache, separate from durable memory. Keep durable decisions and source pointers in the correct project. Avoid secrets, customer data and copied transcripts; revalidate stale facts.

GitLab/Jira/email skills do not authenticate to services. `templates/integrations.example.json` is a human onboarding record, not executable Claude settings. Your platform team supplies approved hosts, tools, scopes and credential storage. A draft is immediately useful without a connector; live reads/writes require one. On an uncertain write result, check the destination before retrying. No generic MCP write filter is advertised by the hook.

STE100-inspired writing is an original plain-language aid. The approved standard and terminology are not bundled, and formal compliance is not certified.

## 13. Distribution and maintenance

Publish source or immutable artifacts through the approved channel. Your repository is public by your choice; no visibility change is made by this release. Do not commit actual user settings, credentials, project memory or organization-private integration configuration.

Use either the standalone setup, individual skills, or the full plugin. The full plugin includes hooks and agents; individual skill uploads do not. Neither marketplace route automatically appends the global preferences. The organization supplies marketplace packaging metadata and approval decisions.

Update all three version fields together. Manually review upstream changes and license terms; never auto-update pins at session start. Run tests, audit and packaging smoke checks. Compare a trusted external hash or use the organization's signing process; bundled hashes alone do not authenticate a publisher. No registry publish action is included.

## 14. Validation and troubleshooting

Node tests cover preservation and repeat setup, collisions, edited files, symlinks, settings merge/removal, missing backups, profile behavior, hook decisions and stdin/stdout behavior. Python tests cover the maintainer ZIP allowlist and manifest. The audit checks imported content hashes and source budgets. Full acceptance scenarios are in [ACCEPTANCE.md](ACCEPTANCE.md).

Native Windows execution, actual hook loading/enforcement in Claude, model skill selection, internal marketplace acceptance and authenticated integrations remain pilot checks. Passing script tests is not production certification. No live token saving has been measured.

| Problem | Next action |
|---|---|
| Node/npm unavailable | Obtain your approved runtime; no internet bootstrap is included |
| PowerShell blocks npm.ps1 | Use npm.cmd or direct Node commands |
| Wrong target | Preview with explicit `--target`; check CLAUDE_CONFIG_DIR |
| Audit fails | Compare provenance/content to a trusted release; do not disable the audit to install |
| Hook syntax unsupported/managed hooks prohibited | Use the explicit skills-only route, or have the platform team validate supported configuration |
| Local hook disabled | Consult your existing settings/policy; setup does not override them |
| Doctor passes but no hook runs | Verify client hook registration and logs in your actual Claude installation |
| Hook entry edited | Save edits and reconcile the owned entry before uninstalling |
| Profile/version mismatch | Remove the existing version before changing configuration |
| Source clone lacks SHA256SUMS.json | Use audit; ZIP verification is for the built release ZIP |
| Skills duplicate | Remove the duplicate distribution route |
| No live comments/emails | Configure the approved connector separately; drafts do not authorize sends |

## 15. Related documentation

- [Operating practices](OPERATIONS.md)
- [Acceptance scenarios](ACCEPTANCE.md)
- [Research and selection evidence](PUBLIC-SKILLS-RESEARCH.md)
- [Third-party notices](../THIRD-PARTY-NOTICES.md)
- [Provenance manifest](../third-party/manifest.json)
- [Official Claude documentation consulted](SOURCES.md)

## 16. Internal-only discovery and delivery quality (2.1)

Use installed skills first, then the approved internal marketplace through the organization-provided tool or catalog. No public marketplace search, installation or fallback is permitted by the harness instructions. If internal access is unavailable, report the gap and request its approved identifier. The integration template records these details without credentials. No connector or catalog endpoint is invented or configured automatically.

The five previously bundled public adaptations remain pinned offline content, subject to internal approval. Historical research and source URLs serve provenance only. They do not authorize runtime downloads. Lean omits those five adaptations. New review, gate and pipeline skills are locally authored and included in all profiles.

For review, use `/arch-code-review`: inspect the intended diff, investigate relevant callers and report actionable defects with evidence. For readiness, use `/arch-quality-gate`: identify required project criteria and return a compact check/status/evidence/next-action table. For CI failures, use `/arch-gitlab-pipeline`: identify the pipeline and SHA, inspect bounded errors, trace the cause and validate the smallest correction. Load another skill only when its specific capability is needed.

Gate results are pass, fail, blocked or not run. Missing tools, inaccessible reports, stale pipeline revisions and skipped required checks cannot support a pass. Existing approved CI supplies the actual checks; the harness does not install scanners or impose arbitrary coverage thresholds. A gate result does not authorize merge or deployment. Pipeline run/retry/cancel/manual-job actions need explicit task authorization and duplicate checks after uncertain responses.

These are model instructions, not deterministic enforcement. The local hook does not classify every marketplace endpoint, MCP call or pipeline API request. Enforce internal-only connectivity, protected branches, required jobs and approvals with organization-managed controls. No new live GitLab/Jira connection or CI configuration is created by installing these skills.

## 17. Architect workflow and original adaptations

See [V3-RESEARCH.md](V3-RESEARCH.md) for actual pinned upstream implementations, licenses/dependencies and Lydia Hallie attribution. No Ponytail, Caveman, Impeccable, Find Skills or Graphify executables are bundled. `third-party/concepts.json` records remote research hashes; the original 91 vendored-file hashes remain unchanged and are checked offline. Concept hashes are not local-file integrity claims.

Fast means direct execution for a small reversible task. Standard means focused implementation and validation. Architect means the main conversation coordinates only the specialist roles needed by complexity/risk. Selecting a profile installs capabilities; it does not authorize delegation or invoke all roles. Reviewer and architect agents have Read/Glob/Grep only. The implementer may edit and run authorized commands; the tester may run authorized checks. No role has an Agent tool, MCP wildcard, permission bypass or implicit external publication authority. Independent reviewers receive requirements, diff and constraints; the coordinator validates findings before accepting fixes.

Acceptance criteria specify IDs, observable outcomes/thresholds, verification method and evidence owner. Completion links each claim to evidence for the current revision; skipped or inaccessible required checks remain blocked. Use templates/checkpoint.md at phase boundaries or before compaction; store only approved project-local notes. Resume verifies revision and freshness. No transcript content is captured automatically.

## 18. Validation and repository intelligence

The architect/plugin PostToolUse hook parses an edited strict JSON file only if it is within the project, <=1 MiB, not a symlink, hidden/control path or known generated directory, and not a protected credential path. It skips tsconfig/jsconfig JSONC conventions. Invalid JSON produces a concise warning without source excerpts. Success stays silent. Errors are advisory and cannot undo an edit. The hook does not execute scripts, format files, validate schemas or assert test success. SessionStart after compact emits one bounded revalidation reminder, without reading saved conversations.

The optional intelligence script is inside the arch-codebase-intelligence skill. [Usage and limitations](../plugin/skills/arch-codebase-intelligence/references/usage.md) cover index/status/query, ignore requirements, security boundaries, limits and optional TypeScript AST extraction. The default uses only Node/Git and tracked allowlisted source. Indexing is explicit, not automatic; source hashes detect dirty changes and cached metadata is reparsed only when changed. Stale queries refuse to answer. Relative dependency traversal is approximate; aliases, computed imports and full language binding are unsupported. Query output is bounded below 16 KiB and reports truncation. Metadata is confidential project data even without snippets.

## 19. Measurement, validation and release status

Global instructions decreased from 2891 to 2505 characters (386 fewer, about 13%). This is source-text reduction, not measured model-token savings. The character/4 estimate is ~627 for global text, ~469 for standard skill discovery, ~534 for architect skill discovery and ~81 extra for architect agent names/descriptions. References, actual model context and tool output cost extra. Existing 3600/2200/2500 character budgets remain, with a 600-character agent-description budget added.

See [implementation record](IMPLEMENTATION-3.md) for milestone and validation evidence and [compatibility](COMPATIBILITY.md) for actual runtime limits. This feature branch does not update stable main, create release tags or upload release assets. Native Windows, actual TypeScript installations and managed Claude behavior need pilot validation before production rollout. No verified Claude version is invented when the client is unavailable.
