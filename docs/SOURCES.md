# Compatibility references

Consulted official Claude documentation on 2026-12-12:

- Skills and supporting references: https://code.claude.com/docs/en/skills
- User/project instructions and memory: https://code.claude.com/docs/en/memory
- Plugin manifest and directory layout: https://code.claude.com/docs/en/plugins-reference
- Managed settings and precedence: https://code.claude.com/docs/en/settings

The package uses a minimal plugin manifest and skill frontmatter (name and description), standard user-level skills, and a global CLAUDE.md block. It avoids depending on a particular model identifier or experimental memory setting. Version 2 uses the documented PreToolUse command hook and requires command-plus-args support in the installed client. The organization's installed version and managed controls still determine feature availability. Confirm the listed commands in that client's help. No external documentation is required to run the installer.

For 2.0.0, also consulted the official hooks reference (including PreToolUse decisions, command/args execution and plugin hooks): https://code.claude.com/docs/en/hooks

Public skill selection, directory-reported popularity signals, exact upstream repositories and excluded candidates are documented in PUBLIC-SKILLS-RESEARCH.md. Pinned upstream commits and hashes are in ../third-party/manifest.json. Third-party license terms are included with the derivative skills.

For 3.0, consulted official custom-subagent and hook contracts on 2026-12-13. See COMPATIBILITY.md for version-discovery versus actual-client validation and V3-RESEARCH.md for concept-source attribution.
