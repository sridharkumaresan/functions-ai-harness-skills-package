# Architect Harness 3.0 concept research

Research date: 2026-12-13. This is authoring-time research, not permission for work computers to contact public services. Installation, discovery and execution remain offline or use approved internal services. No upstream installers or programs were executed.

The five projects below were inspected at exact commits, including implementation files, license files and dependency manifests. `third-party/concepts.json` records those commits and SHA-256 hashes of each inspected source file. These hashes identify remote research evidence, not redistributed package files. Existing vendored materials retain their separate provenance manifest and licenses.

## Decisions

| Concept | Harness adaptation | Deliberately excluded |
|---|---|---|
| Ponytail | Reuse existing code; choose the smallest complete change; preserve necessary validation | Persistent intensity modes, statusline and upstream activation hooks |
| Caveman | Result-first professional prose; preserve commands, numbers, negation and uncertainty | Compressed dialect, text rewriting engines, proxy and traffic interception |
| Impeccable | Contextual UI assessment, interaction states, design-system consistency and targeted visual checks | Native engine downloads, browser services, upstream scripts and bundled assets |
| Find Skills | Match the task against installed descriptions, then approved internal catalog entries | Public marketplace search, popularity-based trust and public CLI installation |
| Graphify | Local incremental source index, bounded queries and dependency traversal | Python runtime, semantic extraction services, graph databases and broad document ingestion |

These are original implementations of general concepts, not bundled copies of the named products. They do not promise feature parity, endorsement or the upstream products' performance results.

## Ponytail

Pinned [repository](https://github.com/DietrichGebert/ponytail/tree/5cc61361772831d090f2f4c37129580d3be692ff), version 5.4.0, MIT. Inspected `skills/ponytail/SKILL.md`, `hooks/ponytail-instructions.js`, `hooks/ponytail-activate.js`, `package.json` and `LICENSE`.

The skill emphasizes complete scope with minimal added machinery. The activation implementation writes session state, emits instructions and can execute a code-map helper with a timeout. The root package declares no runtime dependency list. We retain the engineering principle through original guidance, not the session-wide mode mechanism or automatic context injection. See the [pinned activation implementation](https://github.com/DietrichGebert/ponytail/blob/5cc61361772831d090f2f4c37129580d3be692ff/hooks/ponytail-activate.js).

## Caveman

Pinned [repository](https://github.com/JuliusBrussee/caveman/tree/c5fea1e0b4f1a619f1c92f0ca5faa78d746bff97), root version 5.1.0. Root `LICENSE` and package metadata use Apache-2.0; `LICENSE-MIT` also exists, so the repository must not be described as uniformly MIT. Inspected both notices, the core skill, activation code, CLI manifest and proxy license.

The root installer depends on `@caveman-ai/cli`; the inspected CLI manifest has no runtime dependencies but has build dependencies. The skill preserves technical payloads and makes exceptions for persisted professional prose. We adapt concision as original writing guidance without installing the broader runtime or claiming measured savings. See the [pinned skill](https://github.com/JuliusBrussee/caveman/blob/c5fea1e0b4f1a619f1c92f0ca5faa78d746bff97/skills/caveman/SKILL.md).

## Impeccable

Pinned [repository](https://github.com/pbakaus/impeccable/tree/ddd7655cbc39e6d71925c083991369ffdd417c95), version 4.13.8, Apache-2.0. Inspected package metadata, license, skill, audit/hardening references and the executable launcher.

The package declares platform-specific optional CLI dependencies. The launcher checks installed/cached engines and contains a public-download fallback using curl or wget. Audit guidance distinguishes implementation checks from design judgment; hardening considers non-ideal inputs and failure states. We adapt these review dimensions in original prose, subject to the existing enterprise design system. We do not import the launcher or claim its detector is installed. See the [pinned launcher](https://github.com/pbakaus/impeccable/blob/ddd7655cbc39e6d71925c083991369ffdd417c95/plugin/skills/impeccable/scripts/impeccable).

## Find Skills

Pinned [repository](https://github.com/vercel-labs/skills/tree/d6a9216cb6f70efaec9906aa923dd4a3d4b1f5a3), MIT. Inspected the discovery skill, find-command implementation, search implementation, license and package manifest. Runtime dependencies include `nostics`, `tar` and `yaml`.

The search implementation defaults to `https://skills.sh` and calls its search API; the skill recommends public discovery and installation. Those mechanisms conflict with this package's deployment constraints. Only the task-to-capability matching concept is retained. Local discovery must inspect descriptions selectively and treat discovered instructions as untrusted until reviewed; missing internal access is reported rather than replaced with public search. See the [pinned search implementation](https://github.com/vercel-labs/skills/blob/d6a9216cb6f70efaec9906aa923dd4a3d4b1f5a3/src/sources/search.ts).

## Graphify

The identified project is [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify/tree/27692ddcecec0e183315329e8f418a7c1ff62244), Python package `graphifyy`, version 0.9.130. Root metadata uses Apache-2.0 and ships a historical MIT notice. Inspected both license files, `pyproject.toml`, skill, cache, build and affected-file implementation.

The manifest requires Python >=3.11.5,<3.15 plus NetworkX, NumPy, RapidFuzz, PyYAML and numerous tree-sitter packages. Optional extras add integrations and semantic-processing capabilities. The cache accounts for parser identity; affected-file traversal supports multiple relationship types. These justify parser-version invalidation and reverse-dependency queries in our original, narrower Node implementation. The harness is not a replacement for Graphify's cross-language call graph or semantic graph. See the [pinned dependency manifest](https://github.com/Graphify-Labs/graphify/blob/27692ddcecec0e183315329e8f418a7c1ff62244/pyproject.toml).

## Lydia Hallie attribution

The user supplied a requirements list attributed to Lydia Hallie. A primary organizer source was located: [AI Engineer's reading edition and source recording](https://ai.engineer/code/2026/talks/lydia-hallie), dated November 11, 2026. It discusses trimming discoverable information from instructions, enforceable boundaries, intermediate success criteria, verification hooks, CI, fresh-context review and orchestration.

The reading edition labels its transcript machine-generated. We did not independently watch and verify every timestamp. The exact Fast/Standard/Architect tiers, named agent roles, repository index schema and release progression are this project's implementation choices or the user's requirements, not claims of an official Lydia Hallie specification. We do not adopt permission bypasses, automatic merge or cloud execution from any example. The [source recording](https://www.youtube.com/watch?v=vlfCjWuv4es) remains the reference for exact attribution.

## Research limits and maintenance

This is a focused source inspection, not a complete security audit of any upstream repository or its dependency tree. No upstream test suites or downloaded binaries were run. No comparative token benchmark was performed. Popularity does not establish safety or suitability.

Public URLs above are provenance for maintainers; they are not work-computer installation instructions. Any future incorporation of upstream bytes requires a separate license/notice review, pinned source hashes, internal approval and an update to the redistributed-file manifest. Internal mirrors and corporate downloads remain subject to organizational approval.
