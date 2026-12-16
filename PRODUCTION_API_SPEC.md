# Production API spec

How By Then reads Centaur in production. No credentials and no source text belong in this file.

## Runtime architecture

TanStack Start server function `getLiveSnapshot` calls `loadAuthorizedReview`. The browser cannot pass a URL. The path is fixed: `GET https://api.centaur.io/v2/assets`, then `GET https://api.centaur.io/v2/feed` with `assetIds`, `kinds=trade`, and the computed window.

`analyzeDraft` is the only scorer. A loaded review is recalculated in the session when the user changes the asset, direction, cutoff, count, or exclusions.

## Credential configuration

- Name: `CENTAUR_API_KEY`. Header: `x-api-key`. Never `VITE_`.
- Template: `centaur.env.example` has the name only.
- Local file: `.secrets/centaur.env`, mode 600, gitignored. `startup.sh` sources it before `npm run dev` when the file exists.
- Verified on 2026-12-16: after a restart, the dev server process had the variable, and a live review succeeded. A process that is already listening does not reload the file. `startup.sh` exits when port 8080 is already healthy.
- Production: set the same variable in the host's server environment. This workspace has not confirmed the hosted project already has it. The built client assets were scanned after the final build and did not contain the key, `x-api-key`, or `api.centaur.io`.

## Validated request contract

Checked in `validateAcquisition` before `fetch`:

- One to three symbols, each in BTC, ETH, SOL.
- Absolute UTC start and end, start not after end, duration at most 48 hours.
- Direction and threshold are not sent upstream. The feed returns both directions. `analyzeDraft` rejects a non-positive threshold and a cutoff outside the review.
- An invalid plan is an error. The interval is not silently rewritten.

The server chooses the review as the 48 hours ending at the last completed UTC hour. If Centaur returns a different `meta.appliedTimeRange`, the asset is partial and both bounds are shown.

## Provider behavior, distinguished

Documented (checked 2026-12-16 against docs.centaur.io):

- Auth header `x-api-key`. New keys get the read scopes, including `directory.read` and `feed.read`.
- `401` unauthorized or ineligible owner. `403` missing scope or suspended partner.
- `422` `AMBIGUOUS_IDENTIFIER` lists candidates. By Then does not choose.
- `429` `RATE_LIMITED`, default allowance 1000 requests per key per hour, refilled an hour after the last refill. Account limits vary. `Retry-After` when available.
- Feed `limit` maximum 100. `hasMore: true` means the page is partial. `nextCursor` may be present when `hasMore` is false so it can be used later as `since`.
- An explicit `startTime` before the accessible range can be moved forward. `meta.appliedTimeRange` is the bounds the server used. The feed does not reach past a seven-day window.
- `503` is not documented. By Then treats any other non-200 as a provider failure.

Observed:

- Unauthenticated assets call: HTTP 401, `UNAUTHORIZED`.
- Authenticated product read: BTC, ETH, and SOL each completed. Three feed pages, 56 usable rows, applied window equalled the request. The workbench called the review complete.
- Numeric asset ids were not shown in that session. The current reader returns the id from the directory row it accepted. A missing id is left blank. Historical ids are not restated as re-verified.

Assumed, and labeled as such: a unique symbol or slug match is the right asset. Two matches are withheld.

## Pagination policy

- Continue only when `hasMore` is true and the next cursor is new.
- Stop when `hasMore` is false, even if `nextCursor` is set.
- Stop on a repeated cursor or on `hasMore` without a cursor, and mark the asset partial.
- At most two pages of 100 groups per asset. Hitting the budget with `hasMore` still true is partial, never complete.
- Exact duplicate event ids collapse. Conflicting identities become unresolved and do not count.

## Coverage contract

| Situation | Snapshot | Count | Earliest time |
| --- | --- | --- | --- |
| Every requested asset finished, applied window covers the request, no unclassifiable rows | Ready, asset listed | Definitive for the retrieved feed, not the whole market | Shown |
| Pages remain, window was clamped, cursor repeated, or rows were unclassifiable | Ready if any rows exist, asset withheld | Lower bound | Withheld |
| Finished feed, zero qualifying rows | Ready, asset listed | No qualifying records observed | None for the requested count |
| Missing key, 401, or 403 | Unavailable, no rows | None | None |
| Other provider failure and no usable rows | Error, no rows | None | None |

Diagnostics on a ready Centaur snapshot: requested bounds, applied bounds, retrieval time, feed pages, usable rows, unresolved rows, and a note. A complete requested feed is not complete knowledge of the market.

## Failure handling

- Missing key: no fetch. Message says the key is unset and demo rows were not substituted.
- 401: credential rejected. Not retried.
- 403: permission refused. Not retried. Distinct from 401.
- 429: one retry if `Retry-After` is 0–2 seconds. Otherwise stop. A second 429 stops.
- Timeout (20s) and network failure: provider error, no rows invented.
- Malformed envelope: provider error.
- 503 and other unexpected statuses: provider error, not “the key was refused”.
- A fault harness at `?verify=provider-error` throws before any network call. Retry stays on the fault. Return to demo is the only path back to the fixture.

## Quota protection

Workspace preview, one Node process:

- Fixed symbols BTC, ETH, and SOL. A review longer than 48 hours is not sent.
- Two feed pages, limit 100.
- One upstream investigation at a time. A second distinct window is refused until the first finishes. The same window shares one in-flight promise.
- At most six upstream investigations per process per hour. Cache hits do not count.
- A ready snapshot for the same window is reused for 45 seconds.
- Failures are not cached.
- Exclusions, restores, keep-time, and keep-count do not fetch.

Hosted deployment (`GROK_PROJECT_ID` set), including Vercel Fluid Compute:

- Live reads stay off unless `CENTAUR_ALLOW_PUBLIC_LIVE=1`.
- That flag is not sufficient. `CENTAUR_QUOTA_DATABASE_URL` must also connect. Otherwise the server returns the shared-budget refusal and does not fetch.
- The shared store charges one unit per upstream HTTP call: asset directory, feed page, and the single short retry. It does not charge only a finished investigation.
- Global cap: 48 calls per rolling hour. Visitor cap: 12 calls per rolling hour, keyed by a hash, not by a stored address.
- One global in-flight lease. A second investigation waits or is refused. The lease expires after 210 seconds if the holder dies.
- A database error refuses the read. It does not open the upstream.
- The process-local six-per-hour cap still applies inside the instance that handled the request. It is not the deployment cap.
- No polling.

This shared path is code and simulated tests. Phase 6 did not run it against a live Postgres or a second instance. Do not describe it as verified in production until that happens.

## Source attribution

Not implemented beyond numeric trader id, asset, direction, classification, publication time, and internal record id. `sourceUrl` stays null.

Evidence for withholding links: docs.centaur.io feed and source-transparency pages describe displaying platform, trader, text, and a permalink, and they warn not to infer Telegram or X ids from a source-message id. The Centaur terms (reviewed 2026-12-16) say not to extract, copy, store, or redistribute Public Content except as those terms or a separate agreement allow, with a stricter cache and republish ban for X-derived content. Commercial API use is a separate agreement. The conflict is unresolved, so the stricter retention rule wins. No link is invented.

## Deployment

- App: TanStack Start on the existing Vercel/Nitro path. No second backend. Fluid Compute can run more than one instance, so hosted live depends on `CENTAUR_QUOTA_DATABASE_URL`, not on process memory.
- Server reads `process.env.CENTAUR_API_KEY` at request time.
- Request timeout is 20 seconds inside the app. Host timeouts can still cut a longer chain of pages.
- Do not put the key in client env, HTML, or logs. The server log line is `{source, outcome, pages, records, ms}`.
- Phase 6 did not obtain a Vercel credential or a public URL. See `DEPLOYMENT_GUIDE.md`.

## Test evidence

Automated: 125 source tests, 0 failures, including simulated 401, 403, 429, 503, timeout, bad envelope, repeated cursor, `hasMore: false` with `nextCursor`, clamped window, source-group exclusion, cache, and stale loads. Canonical fixture still requests 3, observes 2, earliest 09:07, record `rec-e-0907`. Typecheck and production build passed. Production preview matched the dev demo. The preview process inherited the server key. It was not used for a third live read.

Browser: demo fixture, fault recovery, and one authenticated review as recorded in `PHASE_STATUS.md`.

## Limitations

- Hosted live is fail-closed until `CENTAUR_QUOTA_DATABASE_URL` is actually connected. The shared limiter is not yet verified on two instances.
- Source links withheld until a written permission exists.
- The hosted project's server env was not inspected. Phase 6 had no Vercel credential and no `CENTAUR_API_KEY`.
- Phase 4 interactions are in the tree. Phase 6 did not repeat an authenticated Centaur read.
