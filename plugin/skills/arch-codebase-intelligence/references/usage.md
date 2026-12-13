# Local repository intelligence

Run from the target Git repository root using Node >=18 and Git. The script is bundled at `scripts/intelligence.mjs` beside this skill. Use its actual installed path; quote paths containing spaces. No npm install is needed.

Before indexing, add `.architect-harness-intelligence/` to the project's approved `.gitignore` or local Git exclude file. The tool refuses tracked or non-ignored state. Confirm this is permitted before indexing confidential code; symbol names and paths are still project information.

```text
node <skill-path>/scripts/intelligence.mjs index
node <skill-path>/scripts/intelligence.mjs status
node <skill-path>/scripts/intelligence.mjs query Widget --limit 10
node <skill-path>/scripts/intelligence.mjs query --affected src/widget.ts --limit 20
```

All commands accept `--root <repository-root>`. Query limit is 1–100 file results, default 20. Status reports freshness; a stale query exits nonzero. Index incrementally reuses metadata for unchanged file hashes, recalculates relative edges, and prunes removed files. All eligible files are re-read to detect uncommitted edits; incremental parsing is not constant-time scanning.

Only Git-tracked supported source extensions are considered. Generated/vendor/sensitive paths and symlinks are excluded. Limits: 5000 files, 512 KiB per file, 32 MiB input/state, 200 entries per metadata category/file. Oversized files are skipped and counted; total-budget overflow fails. Identifiers are capped at 256 characters; omittedMetadata reports dropped/capped metadata. Query records cap individual lists and total output stays below 16 KiB, with truncation flags. No snippets, environment values or raw logs are stored. Pattern exclusion is not content-level secret detection; do not index files containing secrets just because their filenames look safe.

`index --typescript` explicitly opts into loading the project's existing trusted TypeScript package via Node resolution. This executes compiler code. Nothing is installed; missing TypeScript fails with a clear message. Default mode uses approximate lexical extraction; TypeScript mode uses AST extraction, not full compiler binding. Dependencies resolve relative imports only. Aliases, dynamic computed imports, framework-specific generated links, external package graphs, full Java/Rust symbol semantics and runtime call graphs are unsupported. Confirm every decision in source. No-edge is not no-impact.

Generated state is a disposable navigation cache, not a security boundary or an authoritative memory database. Do not commit it; remove the ignored directory when retention policy requires it. There is no background indexing, telemetry, graph server, Python requirement or LLM extraction.
