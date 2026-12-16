# Architecture

TanStack Start, React 19, TypeScript, Tailwind 4. One route: `/` is the workbench. No accounts, no database, no marketing page.

## Boundaries

- `src/domain/types.ts` — internal models. Not a Centaur schema.
- `src/domain/fixture.ts` — fictional records, coverage window, initial claim.
- `src/domain/analyze.ts` — pure validation, coverage, distinct counts, earliest publication time, evidence reasons.
- `src/domain/providers.ts` — fixture loader, client-side live refusal used by unit tests, development-only fault adapter for `?verify=provider-error`, and the provenance check that allows a Centaur snapshot only when every row is non-fictional and has no source URL.
- `src/domain/centaur-contract.ts` — documented feed classification and normalization. It does not perform HTTP.
- `src/domain/centaur-read.ts` — bounded read orchestration with an injected transport. No credential is stored here.
- `src/lib/centaur/client.server.ts` — server-only fetch. Reads `CENTAUR_API_KEY` and sends it as `x-api-key`. Times out at 20 seconds. Reuses a ready snapshot for 45 seconds only when the window matches.
- `src/lib/centaur/review-cache.ts` — that process-local cache. Failures are not cached. Different windows do not share an entry.
- `src/lib/centaur/load-live.ts` — server function called by Run investigation. It accepts a UTC start and end, not a URL or a claim.
- `src/state/load-gate.ts` — drops a finished load when a newer one has started. A new Centaur review clears session exclusions.
- `src/state/workspace-store.ts` — session draft, exclusions, correction lock. Exclusions are not written back to the fixture and do not refetch.
- `src/components/by-then/` — presentation only. Results are read from `analyzeDraft`.

## Counting rules

Let S be the review start, C the claim cutoff, and H the review end, with S ≤ C ≤ H. K is a positive integer. R is the normalized review. X is the session exclusion set. Q is the eligible subset of R.

A row enters Q only when the asset and direction match, the trader id resolves, the source id is not in conflict, the publication timestamp parses, the classification is an explicit opening, a second qualifying report, or a retrospective explicit opening, the publication is inside [S, H], and the id is not in X. The trader is counted once, at their earliest publication in Q. The observed count at C is how many of those earliest publications are at or before C. The earliest time supporting K is the Kth of those publications, ordered by time, then trader id, then source id. Ties stay on the shared instant. If several traders share it, the corrected claim remains “at least K” and the observed count may be larger than K.

Opinions, inferred openings, increases, reductions, closures, unresolved identities, and malformed timestamps never enter Q. Reported event time is never the clock. The same function runs for demo and live rows. Exclusions recompute Q locally. They do not call Centaur again.

If the asset, direction, or review window leaves the declared coverage, status is incomplete coverage. A partial Centaur retrieval may show an in-hand lower bound. It does not yield a definitive earliest time, a conclusive negative, or a supported verdict. A complete covered window with nothing published by C can still be “no qualifying records observed.”

The formal write-up is `ANALYTICAL_ENGINE_SPEC.md`.

## Data mode

Demo mode loads the fixture through the adapter after `assertFixtureSafe` (every row is `fictional: true` and `sourceUrl: null`). Live mode calls `getLiveSnapshot`. If the server has no key, the snapshot is `unavailable` and the workbench renders no records. A thrown load becomes `state: "error"`. Neither path copies fixture rows into a failed live read.

When a key exists, a ready Centaur snapshot may be analysed with the same `analyzeDraft` function. The claim clock for that review is the absolute UTC window returned by the server, not the demo date 2026-01-15. Partial assets stay out of `coverage.assets`. Source text, avatars, and source URLs are removed before the snapshot is returned. Coverage diagnostics record the requested window, the applied window, the retrieval time, pages read, and usable versus unresolved rows.

The key is read from the server environment. `startup.sh` sources `.secrets/centaur.env` when that file exists, then starts the dev server only if port 8080 is down. A server that is already running does not reload the file. The value is not a `VITE_` variable. Deployed hosting must set `CENTAUR_API_KEY` in the server environment. This workspace does not claim that the hosted project already has it.

## State

Zustand holds the draft, excluded ids, lock (`none`, `time`, or `count`), and selection. While a lock is active, exclusions and the unlocked field are reconciled through `proposeCorrections`. An invalid claim or incomplete coverage releases the lock. Nothing is persisted.
