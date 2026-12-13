# Third-party notices

This release includes adapted entrypoints and selected documentation from the following public projects. No endorsement is implied. Each installed derivative skill includes its license. Exact commits, upstream snapshots and SHA-256 file hashes are recorded in [third-party/manifest.json](third-party/manifest.json).

| Installed skill | Upstream | License |
|---|---|---|
| arch-react-performance | Vercel, vercel-labs/agent-skills, react-best-practices | MIT |
| arch-react-composition | Vercel, vercel-labs/agent-skills, composition-patterns | MIT |
| arch-ui-design | Anthropic, anthropics/skills, frontend-design | Apache-2.0 |
| arch-debugging | Jesse Vincent, obra/superpowers, systematic-debugging | MIT, Copyright (c) 2025 Jesse Vincent |
| arch-verification | Jesse Vincent, obra/superpowers, verification-before-completion | MIT, Copyright (c) 2025 Jesse Vincent |

Vercel's pinned README and skill frontmatter declare MIT. That snapshot has no standalone license or copyright notice. The bundled license files state this provenance and supply the MIT permission text without inventing a copyright date. Obtain any additional attribution clarification required by your internal approval process before corporate redistribution.

Anthropic's frontend-design directory supplies an Apache-2.0 LICENSE.txt, retained verbatim. Its original SKILL.md is retained verbatim under the installed skill's references and in the source snapshot. Our entrypoint is explicitly marked as modified. No frontend-design-specific NOTICE file was found in the downloaded directory. No other Anthropic skills or bundled software are included.

The Superpowers MIT license is retained verbatim in both derivative skills. Their original entrypoints are retained under third-party/snapshots for audit; the runtime entrypoints are adapted and shortened. The full Superpowers plugin, hooks, executables and linked companion skills are not included.

Local changes: narrow activation descriptions; selective Vercel rule loading; React-version and existing design-system safeguards; no automatic dependency installation or internet fetching; removal of mandatory companion-skill dependencies; reuse of still-valid verification evidence rather than repeated checks on each message. No third-party scripts are executed during installation.

Original local harness code and instructions have not been assigned an open-source license. The third-party permissions above apply to the identified upstream portions, not automatically to the whole repository.

## 3.0 concept research

Ponytail, Caveman, Impeccable, Find Skills and Graphify were inspected for general concepts only. No new upstream bytes or executables from those projects are redistributed. See docs/V3-RESEARCH.md and third-party/concepts.json for pinned sources, observed licenses, inspected-file hashes and original adaptation boundaries. Existing derivative notices and hashes above remain unchanged.
