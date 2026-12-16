# Test matrix

| Check | Where | Result |
| --- | --- | --- |
| Canonical claim: requested 3, observed 2, traders A and D, earliest 09:07, threshold record `rec-e-0907`, status insufficient | `analyze.test.ts`, `analyze.adversarial.test.ts`, browser | Pass |
| Opinions, inferences, position increases, and duplicate traders do not inflate the count | `analyze.test.ts` | Pass |
| E’s 08:52 event time does not count at 08:52; E counts at publication 09:07 | `analyze.test.ts`, browser keep-count | Pass |
| Exclude E → earliest 09:11 | `analyze.test.ts`, browser | Pass |
| Exclude A’s first report → A remains via the second report | `analyze.test.ts`, browser | Pass |
| Exclude D’s explicit opening → position increase does not preserve D | `analyze.test.ts` | Pass |
| Unreachable threshold has no correction time | `analyze.test.ts` | Pass |
| Keep time sets count to observed and supports the claim | `analyze.test.ts`, browser | Pass |
| Keep count moves cutoff to earliest and supports three traders | `analyze.test.ts`, browser | Pass |
| Count 0, start after cutoff, cutoff after review end | `analyze.test.ts`; count 0 also in browser | Pass |
| ETH, shorts, and a review end of 10:00 withhold earliest time and observed count | `analyze.test.ts`; ETH also in browser | Pass |
| Covered cutoff before any publication → no qualifying records, earliest still computed | `analyze.test.ts` | Pass |
| Review ending 09:05 cannot reach three traders | `analyze.test.ts` | Pass |
| Fixture rows are fictional and have no source URL | `analyze.test.ts` | Pass |
| Live adapter returns unavailable and includes no records | `analyze.test.ts`, browser | Pass |
| Restore an exclusion | Browser | Pass |
| Inspector shows fictional label, classification, and no source link | Browser | Pass |
| Desktop and mobile render, no console errors, no horizontal overflow | `browser-smoke.mjs` | Pass |
| Production build | `npm run build` | Pass |
| Typecheck | `npx tsc --noEmit` | Pass |
| Error screen provoked in the browser | `?verify=provider-error` | Pass (2026-12-16). Retry stayed empty. Return to demo restored observed 2. No uncaught exception |
| Zero observed traders does not become “at least 0” | `analyze.test.ts`, browser cutoff 08:10 | Pass. Count stayed 3. Keep the time stayed disabled |
| Documented feed classification, without a live call | `centaur-contract.test.ts` | Pass |
| Contract-shaped groups: distinct count, exclusion, corrections, withheld partial coverage | `centaur-read.test.ts` | Pass. Samples are not Centaur responses |
| Missing key does not call the transport | `centaur-read.test.ts`, `client.server.test.ts` | Pass |
| 401 stops the read and returns no rows | `centaur-read.test.ts` | Pass, scripted response |
| Ambiguous ETH and empty SOL are not selected; a single BTC row can be analysed | `centaur-read.test.ts` | Pass, scripted response |
| Two feed pages with `hasMore` still true stay partial | `centaur-read.test.ts` | Pass, scripted response |
| Unauthenticated `GET /v2/assets?assetRefs=BTC&limit=1` | Manual probe 2026-12-16 | HTTP 401, error code `UNAUTHORIZED`. No asset id |
| Live Centaur, authenticated, 2026-12-16 | Browser, dev server with the server key | Pass. BTC/ETH/SOL feed complete, 3 pages, 56 usable rows, 0 unresolved. Default cutoff observed BTC 7, ETH 2, SOL 2. These are observations, not fixtures. No fixture trader, no URL, no key on the page |
| Keep-count on that BTC review | Browser | Pass. Cutoff moved to 2026-12-14 14:44:23 UTC. Observed became 3. Status supported. Seconds were kept |
| Exclude the establishing source group | Browser | Pass. Earliest moved to 2026-12-14 14:58:09 UTC. Still 3 traders, from other groups. No additional Centaur request |
| Asset switch inside a loaded review | Browser | Pass. ETH and SOL recalculated locally |
| `hasMore: false` with `nextCursor` present | `centaur-read.test.ts` | Pass, simulated. One feed call |
| Repeated cursor | `centaur-read.test.ts` | Pass, simulated. Partial, not complete |
| Clamped applied window | `centaur-read.test.ts` | Pass, simulated |
| 401, 403, 429 with a long Retry-After, 503, timeout, network, bad envelope | `centaur-read.test.ts`, `client.server.test.ts` | Pass, simulated. No fixture rows. 403 not retried. Stand-in key not copied onto the snapshot |
| 429 with Retry-After of 1 second | `centaur-read.test.ts` | Pass, simulated. One retry |
| Unsupported symbol and a review over 48 hours | `centaur-read.test.ts` | Pass. Transport not called |
| Source-group exclusion keeps another group’s trader | `centaur-read.test.ts` | Pass, simulated groups |
| In-flight cache, ready TTL, errors not cached, reset drops a stale completion | `review-cache.test.ts` | Pass |
| Stale load ignored. Exclusions reset only for a new Centaur review | `load-gate.test.ts` | Pass |
| Client production assets contain the key, `x-api-key`, or `api.centaur.io` | Bundle scan | None found |
| Adversarial eligibility: cutoff equality, next millisecond, offset instants, inclusive start, retrospective publication, ineligible classes, wrong asset, opposite direction, short claim, unknown trader, bad timestamp, missing class | `analyze.adversarial.test.ts` | Pass |
| Duplicate rows collapse; conflicting source ids do not count; second report preserves a trader; removing every qualifying report drops the trader | `analyze.adversarial.test.ts` | Pass |
| Excluding the Kth report moves the earliest time later; restoring it returns the prior result | `analyze.adversarial.test.ts` | Pass |
| Tied threshold does not rewrite the claim to exactly K. Observed count can exceed K | `analyze.adversarial.test.ts` | Pass |
| Sub-minute keep-count keeps the full instant. Minute truncation would drop the trader. Fixture 09:07 stays HH:MM | `analyze.adversarial.test.ts` | Pass |
| Empty complete review versus empty partial review. Partial rows that already reach K still withhold earliest time | `analyze.adversarial.test.ts` | Pass |
| Invalid threshold and impossible bounds | `analyze.adversarial.test.ts` | Pass |
| Unavailable live adapter contains no fixture ids | `analyze.adversarial.test.ts` | Pass |
| Exact overlapping feed event ignored. Conflicting event id and disagreeing trader ids are unresolved | `analyze.adversarial.test.ts` | Pass |
| Generated invariants, seeds 1–24: reorder, duplicate, later cutoff, higher K, exclusion, restore, ineligible noise | `analyze.adversarial.test.ts` | Pass |
| Phase 4 presets, filters, share text, and the production fault gate | `phase4.test.ts` | Pass. Filters do not rescore. Production `dev: false` ignores the fault query |
| Caller-supplied review window is sent unchanged, and the resolved directory id is returned | `centaur-read.test.ts` | Pass, simulated |
| A window longer than 48 hours does not fetch | `client.server.test.ts` | Pass |
| Cache entries for different windows are not reused | `review-cache.test.ts` | Pass |
| Browser: keep-count, exclude E to 09:11, restore, visual filter leaves the count | agent-browser, 2026-12-16 | Pass |
| Production preview ignores `?verify=provider-error` and matches the hydrated demo | preview smoke | Pass |
