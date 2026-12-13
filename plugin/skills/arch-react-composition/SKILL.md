---
name: arch-react-composition
description: Design or refactor reusable React component APIs, compound components and shared state boundaries.
---

Adapted from Vercel's MIT-licensed composition-patterns. See LICENSE.txt; upstream snapshots and hashes ship with the package.
Use when component architecture is the task, not for every JSX edit. Confirm installed React version and existing design-system API compatibility.
Read only the relevant rule in `rules/`: `architecture-*` for boolean props and compound components; `state-*` for providers and state ownership; `patterns-*` for explicit variants and children. Read `react19-*` only in a React 19+ project. Keep public APIs stable unless the requested change authorizes a breaking change. Prefer existing accessibility and component-library conventions. Do not introduce context or a new abstraction when a simple component already meets the need. Validate the changed component contract.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
