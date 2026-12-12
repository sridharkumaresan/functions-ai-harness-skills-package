# Architect Harness 1.1.0

Portable, offline configuration for **Claude Code**, aimed at a senior web architect and a team working across multiple repositories. This is an internally reviewable starter release, not Barclays-approved policy or a replacement for your managed Claude installation.

For the complete architecture, file inventory, skill behavior, commands, memory model, limitations and rollout details, see [Complete Package Reference](docs/PACKAGE-REFERENCE.md).

## Windows: start here

Prerequisites: organization-provided Claude Code and Node.js 18 or later with npm (prefer your organization’s supported Node release). Python is not needed. This package has no npm dependencies and needs no internet downloads or administrator rights. Do not run `npm install` or `npx` for the extracted ZIP; run the local npm scripts below. If PowerShell blocks npm.ps1, use `npm.cmd` instead of `npm`. Claude itself still needs your approved model service; offline installation does not mean offline inference.

1. Obtain the ZIP and its SHA-256 from your approved internal channel. Compare the ZIP hash against the value from a trusted release channel:

```powershell
Get-FileHash .\architect-harness-1.1.0.zip -Algorithm SHA256
Expand-Archive .\architect-harness-1.1.0.zip -DestinationPath .\architect-harness-1.1.0
Set-Location .\architect-harness-1.1.0
npm run verify
npm run setup:preview
npm run setup
```

The default destination is `%USERPROFILE%\.claude`. The Node installer also honors `CLAUDE_CONFIG_DIR`. Use `npm run setup -- --target "C:\approved\claude-home"` if your organization uses a different Claude configuration directory. Preview before applying. Close Claude sessions during installation; do not run installers concurrently.

2. Restart Claude Code. Run `claude --version`, then inspect `/help`, `/memory` and available skills in the installed client. Try `/arch-writing Draft a short email asking a teammate to review an MR by Thursday.` Confirm that it drafts and does not send. Use `docs/ACCEPTANCE.md` for the pilot checks.
3. Copy and complete `templates/CLAUDE.project.md` as `CLAUDE.md` in each repository **only if one does not already exist**. Otherwise merge the useful facts into the existing file. Do not copy all framework references into it.

Installation preserves existing global `CLAUDE.md` bytes and appends a marked preference block. It installs only the five `arch-*` skill directories. It does not change settings, permissions, models, hooks, authentication, MCP servers or existing marketplace skills. File collisions stop installation. Backups and ownership records live in `.claude/.architect-harness`.

To remove, preview and then apply:

```powershell
npm run remove:preview
npm run remove
```

Removal restores original files and refuses to discard edits made after installation. If files changed, save your edits elsewhere, reconcile with the installed release, then remove; do not delete the ownership record to force an overwrite. Backups remain for recovery. Updates require uninstalling the previous release first. The installer rolls back caught installation failures; power-loss recovery may require restoring the saved backup. These files are not a security sandbox.

## Optional: local npm package

The release also provides `architect-harness-1.1.0.tgz` for an npm-based team distribution. Install the local file, without a registry fetch:

```powershell
npm install --global --offline --ignore-scripts --no-audit --no-fund .\architect-harness-1.1.0.tgz
architect-harness install
architect-harness install --apply
```

This adds the command; it does not configure Claude until you run `install --apply`. If your npm global directory requires elevated rights, use the ZIP route instead. No publication to any registry has been performed. The package is marked private to prevent accidental public publication; internal publication requires a reviewed metadata change.

To remove this route, first run `architect-harness uninstall --apply`, then `npm uninstall --global architect-harness`. Removing the npm command alone does not remove Claude configuration. The ZIP supports `npm run verify` through its bundled checksum manifest; for the TGZ, compare the external SHA-256 before installation.

The original Python installer remains available as an alternative for teams using Python. Both installers use the same ownership record. Do not run them concurrently.

## Manual installation without Node or Python

Copy each directory from `plugin/skills/` into `%USERPROFILE%\.claude\skills\`, stopping on any existing directory with the same name. Back up `%USERPROFILE%\.claude\CLAUDE.md`, then append the marked block from `global/CLAUDE.md` once. Do not replace existing instructions. Manual removal means removing only these copied directories and the marked block; retain unrelated edits. Automated ownership tracking does not cover manual installations.

## Choose one skill distribution route

- **Standalone:** use the installer above, or publish the five individual skill folders through your internal skills marketplace.
- **Plugin:** submit the `plugin/` directory, including `.claude-plugin/plugin.json`, to your internal plugin marketplace. It contains the same skills. Let the platform team supply its required marketplace entry and approval metadata. For an approved local test, use `claude --plugin-dir "C:\path\to\architect-harness-1.1.0\plugin"`; commands are namespaced, for example `/architect-harness:arch-writing`.

Do not install the same skills through both routes. Plugin installation alone does not apply `global/CLAUDE.md`; distribute that short preference block separately through your approved user or managed configuration process. No automatic global instruction loading from plugin-root CLAUDE.md is assumed.

## Contents

| Component | Purpose |
|---|---|
| Global preferences | Concise output, scoped discovery, memory discipline and verification |
| arch-engineering | HTML/CSS/SCSS/JS/TS/JSX/TSX, React/Next/Angular/Vue, SPFx, Java and Rust |
| arch-gitlab | MR descriptions, evidence-based reviews and authorized operations |
| arch-jira | Issue comments, progress updates and acceptance criteria |
| arch-writing | Natural emails and STE100-inspired technical wording |
| arch-handoff | Compact handoffs and durable, project-scoped memory |
| docs/OPERATIONS.md | Integration, context and governance decisions |
| docs/ACCEPTANCE.md | Pilot scenarios and release gates |

Default output is brief, but correctness and consequential detail take priority. This package does not promise a fixed token reduction or formal STE100 compliance. See `docs/SOURCES.md` for the Claude documentation consulted.
