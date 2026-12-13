# Architect Harness 3 implementation record

Work is isolated on feature/architect-harness-3; stable main remains 2.1.0 until a separate reviewed merge. Milestones are commits, not published production releases or tags.

## Baseline audit

2.1.0 has 14 skills, nine in lean, a Node-only reversible installer, one limited PreToolUse guardrail, 91 pinned third-party hashes, two distribution formats and dual-remote publishing. Existing tests cover preservation, collisions, hook registration, tamper detection and uninstall refusal. No authenticated connectors, automatic memory database or live Claude validation exist. Keep these boundaries explicit.

Preserve the imported snapshots, licenses, rule files and their hashes. Adapt local entrypoints only. Keep entrypoints <=2200 characters, global instructions <=3600 and combined skill discovery text <=2500. Original 2.1 global text was 2891 characters (~723 heuristic tokens); measure final output without claiming model billing savings.

## 2.2 — Skill intelligence

Shortened global guidance, minimal sufficient engineering, concise professional writing, UI state/accessibility review, local-first internal-only discovery, measurable criteria, independent-review validation and revision-aware handoffs. No upstream executable or dependency is imported. Concept-source review is recorded separately in V3-RESEARCH.md.

## Release acceptance

- All legacy tests remain passing; profile changes preserve existing global/settings bytes and user hooks.
- Optional architect capabilities do not inflate lean or standard discovery.
- Repository indexing stays local, excludes unsafe files, detects staleness and bounds queries.
- Hooks never execute project-supplied commands, fetch dependencies or claim a test suite passed.
- Archive installation/doctor/removal and provenance audits pass offline.
- Windows/live Claude/managed policy checks are recorded as unverified when unavailable, never inferred from macOS unit tests.

## 2.3 — Orchestration and verification

Added an optional architect profile with four tool-scoped agents, Fast/Standard/Architect routing, and optional PostToolUse static JSON validation plus SessionStart(compact) revalidation guidance. The existing PreToolUse controls remain unchanged. Hook registration/removal now owns exact event/entry pairs, preserves unrelated entries and reads legacy records. No Stop hook can create completion loops; no project commands run in hooks. Skill tests and profile preservation tests pass on macOS.

## 2.4 — Repository intelligence

Added an optional Node/Git metadata index with per-file reuse, symbols/exports, relative dependency edges, bounded reverse-impact queries and stale-query refusal. State must be ignored and repository-local. TypeScript AST parsing is opt-in and uses only an existing trusted compiler; the default lexical mode requires no dependencies. Eight isolated Git-fixture tests cover cache reuse, deletion, staleness, exclusions, symlinks, bounds and malformed state. Both modes remain approximate navigation, not semantic correctness evidence.

The directory-form Node test invocation was not portable in the authoring runtime; replaced it with explicit test-file arguments. The complete suite below is the validation authority, not the failed intermediate runner invocation.
