# Phase 3 — Production API

Status: pass (2026-12-16).

## What landed

- Server-only `CENTAUR_API_KEY`, sent as `x-api-key`, never returned.
- Plan validation before transport. Invalid intervals are not rewritten.
- `hasMore` is the only continuation signal. Repeated cursors stop. Page budget is 2 × 100 `kinds=trade` groups per asset.
- `401` and `403` are distinct and not retried. A `429` retries once only for `Retry-After` of 0–2 seconds. Timeout, network failure, bad envelope, and other non-200 statuses, including `503`, are provider failures. No fixture fallback.
- Coverage diagnostics: requested bounds, applied bounds, retrieval time, pages, usable rows, unresolved rows.
- Source-group exclusion. Another group can still carry the trader. Exclusions do not refetch.
- Process-local in-flight dedup and a 45-second cache of ready snapshots only. Not a distributed cache.
- Sub-minute instants display with seconds. Fixture minute times stay HH:MM.

## Live evidence

One product-path review of BTC, ETH, and SOL. A second identical review happened after a server-module reload cleared the cache. Counts, the 14:44:23 keep-count, and the later exclusion are in [../STATE.md](../STATE.md).

## Explicitly not done

Source links. Display of numeric asset ids. A user-chosen window. Cross-instance quota control. Confirmation that hosted env has the key. Phase 4.
