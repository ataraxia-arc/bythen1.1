# Centaur data contract

Status: implemented and live-checked on 2026-12-16. An authenticated bounded read of BTC, ETH, and SOL completed. Source text was not retained. That session did not display directory ids. Phase 4 returns `coverage.resolvedAssets` from the read that produced them and does not fill a missing id from older notes. This document still does not publish an id.

An earlier unauthenticated `GET https://api.centaur.io/v2/assets?assetRefs=BTC&limit=1` (no `x-api-key` header) returned HTTP 401. The JSON object had keys `success`, `error`, and `requestId`. `success` was false. `error.code` was `UNAUTHORIZED`. The body was not stored.

Field names below come from the public OpenAPI 3.1 document at `https://api.centaur.io/v2/openapi.json` (API version 2.0.0), fetched again on 2026-12-16, plus the errors guide. Where those sources disagree, both are recorded.

On that re-read, `FeedItemV2.writtenAt` is “Source-message post time used for group ordering and time filters.” `FeedEvent.timeOfEvent` is “Time the event price was requested for.” `FeedEvent.retrospective` has no description in the schema. `FeedEvent.assumed` is “True when the retained event was inferred, including lone inferred opens, increases, or decreases.” Feed `meta.nextCursor` is `string | null`. Auth is the `x-api-key` header. The errors guide maps 422 `AMBIGUOUS_IDENTIFIER` to `error.details.candidates` with numeric `id`, `name`, nullable `slug`, and for assets a nullable `assetClass`. That code string is in the guide, not in the OpenAPI examples. `AssetDiscovery.assetClass` in the spec is `crypto`, `equities`, `commodities`, `fx`, or `other`.

The workbench calls `getLiveSnapshot` for live mode. Without a key that function returns unavailable. `src/domain/centaur-read.ts` is exercised with an injected transport and contract-shaped JSON. Those tests are not live validation.

## Access

- Base URL: `https://api.centaur.io/v2`.
- Auth: header `x-api-key`. Server-only. Never a `VITE_` variable, page script, log, or screenshot.
- New keys are documented to receive every read scope, plus `webhooks.manage` for an active partner. Relevant scopes: `feed.read`, `directory.read`. `events.read` and `messages.read` are out of the minimum surface unless the feed lacks a required field.
- Default key allowance is documented as 1000 requests, refilled one hour after the previous refill. Account limits vary. `429` may include `Retry-After`.
- The dev server in this workspace can read the key from `.secrets/centaur.env` via `startup.sh`. A process that started before the file existed does not see it. Hosted deployment still needs the variable in the server environment. Live mode must not fall back to the fixture.
- Code: `src/lib/centaur/client.server.ts` performs the GET. `src/domain/centaur-read.ts` decides coverage. `src/domain/centaur-contract.ts` maps groups to internal records and drops `source.text`.

## Minimum reads

| Read | Path | Scope | Role |
| --- | --- | --- | --- |
| Asset discovery | `GET /v2/assets` | `directory.read` | Resolve a symbol to one numeric asset id, or surface ambiguity |
| Partner feed | `GET /v2/feed` | `feed.read` | Source-message groups with `writtenAt`, trader, events, and optional views |

Not in the minimum surface: messages, events, positions, stats, rankings, summaries, theses, webhooks. `GET /v2/assets/positioning` and the feed `assetClass` filter are documented as release-gated.

`GET /v2/events` was inspected in the spec only. Its rows have `timeOfEvent` and a nullable `messageId`, and no `writtenAt`. A null `messageId` means publication time is absent. Do not use `timeOfEvent` to fill that gap.

## Asset resolution

`assetRefs` matches, case-insensitively, in this order: slug, ticker, legacy symbol, then instrument ticker, alias, or FIGI. A numeric string is a literal reference, never an id. Do not send `assetIds` and `assetRefs` together.

Unknown references match nothing. Ambiguous references are a `422` `AMBIGUOUS_IDENTIFIER` in the conventions page, with `error.details.candidates` (`id`, `name`, nullable `slug`, and for assets a nullable `assetClass`). Retry with the chosen numeric id in `assetIds` only. Do not pick a candidate silently.

`symbol` on an asset is the main instrument’s ticker. It is not a globally unique key. On 2026-12-16 each of BTC, ETH, and SOL resolved to one directory row and completed a feed page. The numeric ids stayed on the server.

## Feed query for a future bounded read

- `assetIds`: one resolved id.
- `startTime` / `endTime`: inclusive ISO-8601 UTC bounds on source-message post time.
- `kinds=trade` for openings. Add `view` only when opinions must be shown. Views are beta.
- `limit`: 1–100, default 20.
- At most one extra `cursor` page. `cursor` and `since` are mutually exclusive.
- The feed window is a rolling 7 days. `startTime` is clamped. `meta.appliedTimeRange` is the range actually used. `meta.serverTime` is when the response was produced. `dataComputedAt` may reuse a default first page for up to 10 minutes. That is not a historical snapshot of what was known at the cutoff.

A 48-hour review ending at the last completed UTC hour fits inside the documented 7-day window. It was not executed.

## Field mapping

Observed-in-response is **no** for every row. “Required” means the OpenAPI schema marks it required.

| Product need | Documented name | Type | Required | Missing-data rule |
| --- | --- | --- | --- | --- |
| Group / source message id | `FeedItemV2.id` | string | yes | Drop the group if absent |
| Publication time | `FeedItemV2.writtenAt` | date-time | yes | If absent or unparseable, no event in the group can qualify |
| Trader id | `trader.id` and `events[].traderId` | integer | yes | Unclassifiable if absent. Do not invent a display name |
| Trader label | `trader.name`, `trader.slug` | string, slug nullable | yes / slug required-nullable | Do not persist. Display is a permission question |
| Asset id | `events[].assetId`, `asset.id` | integer | yes | Must match the resolved id |
| Asset symbol | `asset.symbol` | string | yes | Display only after id resolution |
| Event id | `events[].id` | integer | yes | Stable exclusion key with the group id |
| Action | `events[].type` | `open`, `close`, `increase`, `decrease` | yes | Unknown type is unclassifiable |
| Direction | `events[].direction` | `long`, `short` | yes | Missing direction does not qualify |
| Inferred | `events[].assumed` | boolean | yes | Missing or true does not qualify as an explicit opening |
| Retrospective | `events[].retrospective` | boolean | yes | True can still qualify, only at `writtenAt` |
| Price-request time | `events[].timeOfEvent` | date-time | yes | Not the publication clock. Not yet a confirmed reported-open time |
| Quote time | `priceQuotedAt` | date-time or null | required, nullable | Ignore for eligibility |
| Source URL | `source.url` | string or null | required, nullable | Show only when non-null and display is permitted. Never invent one |
| Source text | `source.text` | string or null | required, nullable | Do not store. Do not inject as HTML |
| Opinion | `views[]` | trade view | array required; items only if `kinds` includes `view` | Directional opinion. Never a qualifying opening |
| Page completeness | `meta.hasMore`, `meta.nextCursor` | boolean, string or null | documented on the feed meta | `hasMore` after the page budget is partial coverage |
| Applied bounds | `meta.appliedTimeRange.startTime`, `endTime` | date-time or null | documented | If narrower than the request, coverage is partial |
| Retrieval time | `meta.serverTime` | date-time | documented | Provenance, not a trade time |

`GET /v2/events` also has `autoGenerated` and `messageId` (nullable). `FeedEvent` does not. The feed guide says auto-generated system events are excluded from the feed. Do not assume a feed row without that field is user-reported beyond `assumed`.

## Eligibility

Only these feed events can add a distinct trader:

- `type=open`, `assumed=false`, `retrospective=false` → explicit opening.
- `type=open`, `assumed=false`, `retrospective=true` → retrospective explicit opening, counted at `writtenAt`.

Excluded from the strict count:

- `assumed=true` → inferred opening.
- `type=increase` → position increase. Stored, not counted.
- `type=decrease` → position reduction. Stored, not counted.
- `type=close` → position closure. Stored, not counted.
- `views[]` → directional opinion.
- Any missing type, assumed flag, retrospective flag, direction, trader id, or publication time.
- An event or view whose trader id disagrees with the group trader id. The row is `unresolved`. Neither id is trusted.
- A repeated source id whose payload disagrees with the first copy. The row is `unresolved`, and the asset’s retrieval is partial.
- An exact repeated source id (overlapping pages of the same event) is dropped. It does not increase the distinct count and does not by itself make retrieval partial.

A second qualifying open for the same trader is a product concept, not a Centaur type. It can preserve the trader and must not increment the distinct count. Missing classification fields never become an explicit opening.

`assumed: true` is displayed like other trades in Centaur’s example app. By Then does not count those rows.

## Coverage

Retrieval coverage is separate from the claim verdict.

| State | Meaning |
| --- | --- |
| `COMPLETE_REVIEW` | Applied range covers the request, pagination finished with `hasMore=false` inside the page budget, and the payload validated |
| `PARTIAL_REVIEW` | Clamped window, `hasMore` after the allowed page, a later page failed, or rows were unclassifiable |
| `EMPTY_REVIEW` | The applied request succeeded and returned no groups. This is not knowledge of all trading |
| `UNAVAILABLE` | No key, `401`, or `403` |
| `INVALID_QUERY` | `400` or `422`, including an ambiguous symbol |
| `PROVIDER_ERROR` | `429`, `5xx`, timeout, or a body that does not match the envelope |

While coverage is partial:

- An observed qualifying count is a lower bound.
- Do not issue a definitive “insufficient” or “no qualifying records” verdict.
- Do not state an exact earliest supporting time.
- Say which part is incomplete: clamped `appliedTimeRange`, unread cursor, or unclassifiable rows.
- If the rows already in hand meet the threshold, say that this observation is not an exhaustive count.

`COMPLETE_REVIEW` is complete retrieval of the requested feed selection. It is not complete knowledge of the market.

## Errors

Success envelope: `{ success, data: { results, meta }, requestId }`.

Failure envelope: `{ success: false, error: { code, message, details? }, requestId }`.

| HTTP | Documented code | Adapter result |
| --- | --- | --- |
| 401 | `UNAUTHORIZED`, `API_KEY_OWNER_INELIGIBLE` | `UNAVAILABLE`. No retry storm |
| 403 | `FORBIDDEN`, `PARTNER_SUSPENDED` | `UNAVAILABLE` |
| 400 | `INVALID_CURSOR` | `INVALID_QUERY`. Do not reuse the cursor |
| 422 | `VALIDATION_ERROR`, `AMBIGUOUS_IDENTIFIER`, `BUCKET_LIMIT_EXCEEDED` | `INVALID_QUERY`. Ambiguity keeps the candidate list and does not choose |
| 429 | `RATE_LIMITED` | `PROVIDER_ERROR`. Honor `Retry-After` once, then stop |
| Other | — | `PROVIDER_ERROR` |

Sanitize messages. Do not log the key, raw `source.text`, or unrestricted payloads. One timeout, no duplicate-cursor loop, at most two feed pages per asset.

## Provenance

A live snapshot must say the origin is Centaur, name the adapter, include `requestId` and `serverTime`, and list the applied time range. It must not set `fictional: true`. The fixture loader must keep rejecting non-fictional rows and source URLs. The two paths do not share records.

## Permission gaps

Terms last updated 13 August 2026. They do not grant a general right to copy, store, redistribute, or commercialize Public Content. X-derived content is further restricted, including against derivative datasets except as the terms or a separate written agreement allow. Commercial API use is a separate agreement. The Builder Challenge page offers partner-level access to registrants and asks for a live-data demo. It does not state a redistribution license. Until that is confirmed, a live UI may show derived counts and Centaur numeric ids. It must not persist source text, avatars, or a bulk export.

## Observed on 2026-12-16

Two authenticated product reads, the second after a server-module reload cleared the process cache. Each returned a ready snapshot: 3 feed pages, 56 usable rows, 0 unresolved, requested and applied window `2026-12-14T07:00:00.000Z` to `2026-12-16T07:00:00.000Z`. The workbench marked the feed complete, which this code does only when `hasMore` is not true and the applied window covers the request. `nextCursor` was not logged. At the default cutoff, 12 hours before the review end, BTC showed 7 qualifying traders and the requested count of 3 was first reached at `2026-12-14T14:44:23.000Z` (internal record `centaur-e-1586872`). ETH showed 2. SOL showed 2. Those figures are observations of that retrieval. They are not engine constants. `timeOfEvent` was not used as publication time. Contract-shaped unit tests remain simulated.

Source URLs and source text stay dropped. The feed guide describes safe rendering of source text and permalinks. The public terms still prohibit storing or redistributing Public Content without a separate agreement. The UI can point at an internal record id and a numeric trader id. It cannot open the underlying post.
