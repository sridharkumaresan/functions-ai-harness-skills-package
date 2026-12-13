---
name: arch-codebase-intelligence
description: Query a bounded repository-local symbol and dependency index for cross-file exploration and impact analysis.
---

Use only when targeted search is insufficient for a cross-file question. The bundled Node script uses Git-tracked source files and no downloads. Read [usage](references/usage.md) before invoking it. Keep its generated index ignored and repository-local; never upload, commit or copy it into global memory. File paths and symbol names can themselves be confidential.
Index metadata is a navigation aid, not authority or a complete semantic graph. Check freshness before querying. Re-index after relevant edits, deletes, renames or parser changes. Confirm returned relationships in current source before deciding a fix or affected test scope. Do not conclude a file is unaffected solely because no edge was found.
Default to one bounded query, then inspect relevant source. Use the existing TypeScript Compiler API only with explicit project trust and opt-in: loading installed compiler code executes it. Otherwise use the conservative fallback and disclose uncertainty. Never install TypeScript or Graphify, fetch public packages, run LLM extraction or start a graph service.
Use installed skills first and approved internal marketplace discovery only. Respect project exclusions and managed controls. If indexing is unsafe, unsupported or too large, fall back to targeted filename/text searches rather than widening limits silently.
