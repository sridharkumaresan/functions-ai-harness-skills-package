# Compatibility references

Consulted official Claude documentation on 2026-12-12:

- Skills and supporting references: https://code.claude.com/docs/en/skills
- User/project instructions and memory: https://code.claude.com/docs/en/memory
- Plugin manifest and directory layout: https://code.claude.com/docs/en/plugins-reference
- Managed settings and precedence: https://code.claude.com/docs/en/settings

The package uses a minimal plugin manifest and skill frontmatter (name and description), standard user-level skills, and a global CLAUDE.md block. It avoids depending on a particular model identifier, experimental memory setting or hook event. The organization's installed version and managed controls still determine feature availability. Confirm the listed commands in that client's help. No external documentation is required to run the installer.
