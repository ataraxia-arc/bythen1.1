# Decisions

The working log, including the original numbering, is [DECISIONS.md](../DECISIONS.md). This file restates the decisions a new session must not reverse. If the two files disagree, update both in the same change.

## Product

- One TanStack Start app. No second framework, no accounts, no database.
- Internal types are not the Centaur schema.
- Publication time is the only eligibility clock. A reported event time never replaces it.
- A second qualifying report keeps the trader and does not double-count. Increases, reductions, closures, opinions, and inferred openings do not count.
- Incomplete fixture coverage (ETH, shorts, a window outside the demo) is not an empty-market finding. A covered window with nothing published by the cutoff can be “no qualifying records observed.”
- The demo date is 2026-01-15. It is a labeled session, not a market day.
- Fixture traders are letters A–F. `sourceUrl` is null. Live rows are not fictional and also keep `sourceUrl` null.
- Live mode never falls back to demo rows.
- Correction locks sit on top of pure proposals. A zero observation does not become a count of 0.
- `analyzeDraft` is the only scorer. The UI reads its explanation. It does not recount.
- Conflicting identities are unresolved. Exact duplicate ids collapse.
- A tied threshold stays “at least K”. The observed count may exceed K.
- Sub-minute cutoffs are absolute instants. Minute-aligned fixture times stay on HH:MM. The display shows seconds when the instant is not on a minute boundary.

## Centaur

- The server holds `CENTAUR_API_KEY` and sends `x-api-key`. It is not a `VITE_` variable. A missing key returns before `fetch`.
- A single directory match may be used. An ambiguous match is not auto-selected.
- `writtenAt` is the publication clock. `timeOfEvent` is the documented price-request time and is stored as `reportedEventTime: null`.
- Source text, avatars, and source URLs are dropped. Public terms do not grant this app a redistribution right. The feed guide describes rendering source content. That conflict is unresolved, so links stay off.
- `hasMore` is the continuation signal. `nextCursor` may exist when `hasMore` is false. This app does not poll and does not follow that leftover cursor.
- A `429` is retried once only when `Retry-After` is 0–2 seconds. `401` and `403` are not retried. `503` is a provider failure, not a missing key.
- The acquisition plan is validated before any request: BTC, ETH, or SOL, one to three symbols, absolute bounds, at most 48 hours. Invalid plans are not rewritten.
- Quota control is process-local: two pages, limit 100, 20-second timeout, one in-flight read, 45-second ready cache. Exclusions do not refetch. This is not a distributed limiter.
- Partial retrieval is a lower bound. The earliest time and a conclusive negative stay withheld.
- Live market counts are observations of a retrieval. They are not engine constants.

## Interface

- Neutral research UI. Premium identity is deferred.
- `?verify=provider-error` is a development harness. Production ignores it. Retry stays on the fault. Returning to demo loads the fixture only then.
- A live Centaur read waits for Run investigation. Presets do not fetch.
- Copied text is a qualified session conclusion. It is not a source-post export.
- A directory id is shown only when that read returned it.
