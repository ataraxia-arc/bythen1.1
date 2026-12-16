# Phase 4 — product interactions

Status: CONDITIONAL PASS (2026-12-16).

The workbench can be operated from claim to qualified conclusion. `analyzeDraft` was not replaced. The canonical fixture is unchanged.

Passed here: explicit live run, UTC multi-date bounds, presets, correction locks, timeline filters that do not rescore, exclusion and restoration, coverage copy, clipboard text, development-only fault hook, desktop and mobile smoke, production preview matching the hydrated demo.

Not passed here: a new authenticated Centaur read. This checkout has no `CENTAUR_API_KEY`. Source links stay off.

Phase 4.1, commit `5741855`: lint is clean, a copied conclusion can name excluded source-group ids, and a process accepts at most six upstream investigations per hour with one in flight. A hosted process still needs `CENTAUR_ALLOW_PUBLIC_LIVE=1` before it will call Centaur. That is not a multi-instance limit. Re-checked: 197 script tests, 143 source tests, lint, and build.

Details: [../../PRODUCT_FUNCTIONALITY_SPEC.md](../../PRODUCT_FUNCTIONALITY_SPEC.md).
