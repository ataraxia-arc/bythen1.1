# Architecture

TanStack Start, React 19, TypeScript, Tailwind 4. One route, `/`, is the workbench. Auth is off. The database is off. There is no marketing page.

The shorter working note at the repository root is [ARCHITECTURE.md](../ARCHITECTURE.md). This file is the one to read in a new session. If they disagree, trust the code and this file, then update both.

## Request flow

```text
Browser
  Demo data  -> fixture adapter -> analyzeDraft
  Live Centaur -> Run investigation sends start and end only
                    -> getLiveSnapshot (server function, no caller URL)
                         -> loadAuthorizedReview
                         -> CENTAUR_API_KEY from the server environment
                         -> process-local cache keyed by the window
                         -> executeCentaurRead
                              -> validate plan (BTC/ETH/SOL, <= 48h)
                              -> GET /v2/assets then GET /v2/feed
                              -> normalizeTradeFeed (drop source text and URLs)
                    -> ProviderSnapshot
  analyzeDraft(draft, records, exclusions, coverage)
  UI reads the analysis. It does not recount.
```

Exclusions, cutoff edits, and count edits stay in the Zustand session. They call `analyzeDraft` again. They do not call Centaur.

## Modules

| Path | Responsibility |
| --- | --- |
| `src/domain/types.ts` | Internal models. Not a Centaur schema. |
| `src/domain/fixture.ts` | Fictional records and the initial claim. |
| `src/domain/analyze.ts` | The only scorer. Coverage, distinct counts, earliest publication, corrections, explanations. |
| `src/domain/providers.ts` | Fixture loader, development-only fault adapter (`?verify=provider-error`), provenance check. |
| `src/lib/centaur/load-live.ts` | Server function. Accepts a UTC start and end. It does not accept a URL or a claim. |
| `src/domain/centaur-contract.ts` | Feed classification and normalization. No HTTP. |
| `src/domain/centaur-read.ts` | Bounded read plan and orchestration. Transport is injected. No credential stored here. |
| `src/lib/centaur/client.server.ts` | Server-only `fetch`. Header `x-api-key`. 20s timeout. Sanitized log line. |
| `src/lib/centaur/review-cache.ts` | Process-local cache. Ready snapshots only, and only for the same window. Failures are not cached. |
| `src/state/load-gate.ts` | Ignores a stale load. A new Centaur review clears exclusions. |
| `src/state/workspace-store.ts` | Draft, exclusions, correction lock. |
| `src/components/by-then/` | Presentation. Reads `analyzeDraft`. |

## Scoring model

Let S be the review start, C the cutoff, and H the review end, with S ≤ C ≤ H. K is a positive integer.

A row counts only when the asset and direction match, the trader id resolves, the source id is not in conflict, the publication timestamp parses, the classification is an explicit opening, a second qualifying report, or a retrospective explicit opening, the publication is inside [S, H], and the row is not excluded. Exclusion matches the record id or, on live rows, the source-group id. Another group can still carry the same trader.

The trader is counted once, at their earliest qualifying publication. The observed count at C is how many of those earliest publications are at or before C. The earliest time supporting K is the Kth of those publications. Ties stay on that instant. The claim remains “at least K” even if the observed count is larger.

Opinions, inferred openings, increases, reductions, closures, unresolved identities, and bad timestamps do not count. `timeOfEvent` is not the clock.

Partial coverage can show an in-hand lower bound. It does not yield a definitive earliest time, a conclusive negative, or a supported verdict.

Formal rules: [ANALYTICAL_ENGINE_SPEC.md](../ANALYTICAL_ENGINE_SPEC.md).

## Centaur integration

- Base URL `https://api.centaur.io/v2`.
- Directory lookup, then at most two `kinds=trade` pages of 100 groups per resolved asset.
- `hasMore` continues. A `nextCursor` with `hasMore: false` does not.
- Applied window narrower than the request, a repeated cursor, or unclassifiable rows mark that asset partial.
- Source text, avatars, and URLs are dropped before the snapshot reaches the browser.
- Contract: [PRODUCTION_API_SPEC.md](../PRODUCTION_API_SPEC.md) and [CENTAUR_DATA_CONTRACT.md](../CENTAUR_DATA_CONTRACT.md).

## Deployment shape

`npm run build` writes a Vercel/Nitro output. That output is generated and is not part of the source commit. The host must provide `CENTAUR_API_KEY` to the server process. The client bundle must not contain it. A process with `VERCEL` or `GROK_PROJECT_ID` set will not call Centaur unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and `CENTAUR_QUOTA_DATABASE_URL` both work.

`startup.sh` is the sandbox revive script. It sources `.secrets/centaur.env` when present, then starts `npm run dev` only if port 8080 is down.

## Platform files that are not the product

`src/lib/auth/**`, `src/lib/app-data/**`, `server/middleware/grok-pwa.ts`, and `public/__grok/` are App Builder plumbing. By Then does not sign users in and does not call those data connectors. Do not delete them inside the sandbox. Do not import them into the scoring path.

`src/lib/auth/preview.ts` contains the platform’s shared preview OAuth client secret. That is not the Centaur key. Auth is off, so the workbench does not use it. Do not copy that value into docs or logs.
