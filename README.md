# Architect Harness 3.0.0

An offline-installable Claude Code package for architects and developers: shared working preferences, selectively loaded skills, onboarding, and optional local guardrails. It supports Windows-first installation with Node/npm; no Python or dependency download is needed on the work computer.

[Complete package reference](docs/PACKAGE-REFERENCE.md) · [Public skill research](docs/PUBLIC-SKILLS-RESEARCH.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)

## What is included

- Nine local skills: engineering, code review, quality gates, GitLab pipelines, GitLab, Jira, writing, handoffs and onboarding.
- Five adapted public skills: Vercel React performance and composition, Anthropic frontend design, Superpowers debugging and verification.
- Pinned sources, original snapshots, licenses and SHA-256 provenance checks.
- A local `PreToolUse` hook for direct credential-file access, direct control-file edits, and confirmation of recognized risky commands and web requests.
- Standard, lean and optional architect installation profiles, installed-file checks and approximate context-overhead reporting.

The package has no authenticated connectors, background agents or automatic memory database. Hooks are limited defense in depth, not a sandbox or proof of correct work. See the reference for exact coverage and gaps. Corporate review and native Windows/Claude validation remain necessary.

## Windows setup

Use your approved Node.js/npm and Claude Code installations. Node >=18 is declared for compatibility; prefer your organization's supported version. Transfer the release through an approved channel. Compare the archive hash against a trusted value, extract it, then open PowerShell inside the folder:

```powershell
npm run verify
npm run setup:preview
npm run setup
npm run doctor
npm run context
```

`verify` works on our release ZIP, which includes `SHA256SUMS.json`. Skip it for a Git clone or GitHub's automatic source ZIP; use `npm run audit` there instead. No `npm install` or `npx` is needed. If PowerShell blocks `npm.ps1`, use `npm.cmd` instead.

Restart Claude Code and check that the hook and skills appear in the client's configuration. Try `/arch-onboarding` and a harmless coding or email-draft request. `doctor` verifies local files and registration; it cannot prove the client loaded them.

By default, npm setup installs the standard profile and registers the hook in your user-level `settings.json`, preserving existing settings and hook entries. This uses the documented command-plus-args hook form; older managed Claude versions may not support it. If hooks are prohibited or unsupported, use the explicitly unguarded route:

```powershell
npm run setup:skills-only
```

For a smaller skill discovery surface (nine local skills, no imported specialists):

```powershell
npm run setup:preview -- --profile lean
npm run setup -- --profile lean
```

The target is `CLAUDE_CONFIG_DIR` when set, otherwise your home directory's `.claude` (normally `%USERPROFILE%\.claude`). Override with `-- --target "C:\approved\claude-home"`. Close Claude during installation and do not run installers concurrently.

## Existing installations (including 1.x and 2.x)

Remove the previous installation using its original package first (`npm run remove`, or its Python uninstall command if originally installed that way). Preserve and reconcile any local edits when removal refuses. Then install 3.0.0. There is no in-place migration, and profile/guardrail changes also require removal followed by setup. Keep the old package for rollback.

## Optional Architect profile

```powershell
npm run setup:preview -- --profile architect
npm run setup -- --profile architect
npm run context -- --profile architect
npm run compatibility
```

Lean keeps 9 local skills; standard keeps 14 skills. Architect adds workflow routing and local repository intelligence (16 skills total), four scoped agents and, with guardrails enabled, static JSON validation and a compact-resume reminder. No agent or index runs at installation. The full plugin exposes the architect capabilities; individual skill uploads do not install agents/hooks. Choose one route.

Fast tasks execute directly. Standard tasks use focused implementation and checks. Architect tasks selectively delegate when authorized, validate independent findings and use bounded repository intelligence where useful. See [complete reference](docs/PACKAGE-REFERENCE.md), [compatibility/pilot requirements](docs/COMPATIBILITY.md) and [concept research](docs/V3-RESEARCH.md).

This implementation is staged on a feature branch. Stable main is preserved until a separate reviewed merge. No 3.0 production tag or registry release is implied.

## Per-project setup

Merge verified facts from `templates/CLAUDE.project.md` into each project's existing `CLAUDE.md`, or create it if absent. Keep build commands, architecture and project-specific facts there. Do not copy all skills or the full package reference into global/project instructions.

## Removal

```powershell
npm run remove:preview
npm run remove
```

Removal refuses to discard edits to managed content. It removes only its unchanged hook entry and preserves other settings changes. Original global instructions are restored and backups remain. Manual edits to the owned hook entry must be reconciled before removal.

## Local npm package

A local TGZ supports offline installation of the command:

```powershell
npm install --global --offline --ignore-scripts --no-audit --no-fund .\architect-harness-3.0.0.tgz
architect-harness install --guardrails
architect-harness install --guardrails --apply
architect-harness doctor
architect-harness context
```

The npm installation itself does not configure Claude. If your global prefix needs elevated rights, use the extracted ZIP route. Before removing the npm command, run `architect-harness uninstall --apply`, then `npm uninstall --global architect-harness`. The TGZ uses an external SHA-256; it does not include the ZIP's verification manifest.

## Internal marketplace

Skill discovery and installation must use your approved internal marketplace only. There is no public marketplace fallback. The five bundled public adaptations are offline content subject to internal approval; their source URLs are provenance only.

Choose one distribution route. Publish `plugin/` through your approved plugin marketplace, or individual folders from `plugin/skills/` through the skills marketplace. Do not install duplicate standalone/plugin copies. The plugin includes its hook in `hooks/hooks.json`; individual skill folders do not. Apply the global preferences separately for marketplace distribution. No corporate marketplace or connector is accessed by this package.

## Validation and maintenance

```powershell
npm test
npm run audit
npm run context
npm pack --offline --ignore-scripts --pack-destination dist
```

The Python helper is retained only for maintainers building a full ZIP (`python3 scripts/manage.py package`); installation is Node-only. Generated distributions are not committed. No registry publication or open-source license for original local code is implied by a public repository; included third-party components retain their listed licenses.
