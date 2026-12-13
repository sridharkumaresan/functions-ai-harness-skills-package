---
name: arch-react-performance
description: Review or improve React and Next.js performance when rendering, data fetching or bundle size is relevant.
---

Adapted from Vercel's MIT-licensed react-best-practices. See LICENSE.txt; pinned originals and hashes are in the package's third-party manifest.
Confirm installed React/Next versions, router, compiler and runtime first. Use repository patterns and existing dependencies; examples are not permission to add packages, fetch URLs or run npx. Do not apply React 19 or Next-specific APIs to older React/SPFx projects.
Choose the observed bottleneck and read only one or two matching files under `rules/`, expanding only with evidence:
- Request waterfalls: `async-*`.
- Bundle/loading cost: `bundle-*`.
- Server boundaries and caches: `server-*` (check authorization and tenant isolation before caching).
- Client requests: `client-*`.
- State/effects/renders: `rerender-*` or `rendering-*`.
- Measured hot JavaScript paths: `js-*`; advanced patterns only when simpler changes are insufficient.
List matching filenames before reading contents. Do not read all rules or recreate a compiled guide. Measure where possible; report the changed behavior, relevant checks and remaining uncertainty. Do not claim a performance gain from code appearance alone.

Use installed skills first; discover/install missing skills only through the approved internal marketplace. No public marketplace search, install or fallback.
