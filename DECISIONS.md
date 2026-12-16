# Decisions

1. **Preserve the existing TanStack Start app.** Phase 0 did not introduce a second framework. Auth and the database stay off. Exclusions are session-local.

2. **Internal types are not the Centaur schema.** Field names describe the workbench. Phase 1 has to map whatever the real API returns.

3. **Publication time is the only eligibility clock.** Trader E’s reported event at 08:52 does not support a 09:00 cutoff. The 09:07 publication does.

4. **Second qualifying reports count; they do not double-count.** A’s 08:40 report keeps trader A if the 08:32 report is excluded. D’s 08:58 position increase does not.

5. **Incomplete coverage withholds verdicts.** ETH, shorts, and a review window outside 08:00–09:15 UTC on 2026-01-15 do not produce an empty-market finding. A covered window with nothing published by the cutoff can still be “no qualifying records observed.”

6. **Fixture date is 2026-01-15.** The specification gave clock times only. The date is a labeled demo session, not a market day.

7. **No invented source links or account identities.** Traders are A–F. `sourceUrl` is null. The loader rejects a row that is not marked fictional or that carries a URL.

8. **Live mode is an explicit refusal.** It is not a silent fallback to demo rows.

9. **Neutral research UI.** Paper, ink, one forest accent, one clay attention color. Premium identity is deferred to Phase 5. No custom share card; this phase is a data workbench, and `site.json` was left unset so platform title injection keeps using the document title.

10. **Correction locks are session behavior on top of pure proposals.** `proposeCorrections` decides whether a correction exists. The store applies it and keeps it in sync when exclusions change. A zero observation does not write a count of 0.

11. **Phase 1 authenticated reads were later demonstrated.** An earlier pass in this workspace recorded a missing key. On 2026-12-16 the server process did hold `CENTAUR_API_KEY`, and a bounded feed read succeeded. See `PHASE_STATUS.md`.

16. **The server, not the browser, holds the key.** `CENTAUR_API_KEY` is read in `client.server.ts` and sent only as `x-api-key`. It is not a `VITE_` variable. A missing key returns before `fetch`.

17. **Unique directory rows are accepted; ambiguous ones are not.** A single asset whose symbol or slug matches the query is used. Two matches, or an ambiguous error with candidates, produce a withheld asset and no silent choice.

18. **Centaur `timeOfEvent` is not the product's reported-open time.** On feed events the spec describes it as the time the event price was requested for. Normalized rows store `reportedEventTime: null`.

19. **Source text, avatars, and source URLs are dropped at the boundary.** Terms do not grant a redistribution right. Live rows are `fictional: false` and `sourceUrl: null`.

20. **Partial retrieval is a lower bound.** Unread pages, a repeated cursor, a clamped applied window, or unclassifiable rows keep the asset out of `coverage.assets`. In-hand qualifying traders may be shown as “at least N”. The earliest supporting time and a conclusive negative stay withheld.

12. **Publication time, if the feed is used, is `writtenAt`.** `timeOfEvent` stays unmapped until a real payload shows what it means. The events list has no `writtenAt`; a null `messageId` cannot be backfilled.

13. **Symbols are not asset ids.** Ambiguous `assetRefs` must be shown and retried with `assetIds`. The client must not choose.

14. **Assumed opens do not qualify.** Centaur’s example app may display them as trades. By Then still excludes them from the distinct-trader count.

15. **The fault URL is a harness, not a data mode.** `?verify=provider-error` throws. Retry stays on the fault. Returning to demo data removes the query and loads the fixture only then.

21. **Phase 2 formalized the count without a second engine.** `analyzeDraft` remains the only scorer. Explanation metadata is produced in that pass. The UI reads it. Exclusions stay on the already loaded rows.

22. **Conflicting identities are unresolved.** Same source id with different payload, or an event trader id that disagrees with the group trader id, does not pick a winner. Exact duplicate ids are collapsed.

23. **Reductions and closures are stored and not counted.** Dropping them hid why a row was ineligible. Mapping them onto an opening would have been worse.

24. **Sub-minute cutoffs are absolute instants.** Keep-count used to write HH:MM, which truncates a publication at 08:40:30 to 08:40:00 and drops the trader. Minute-aligned fixture times still use the clock control.

25. **A tied threshold is not rewritten to exactly K.** The claim language is “at least K”. If more traders share the Kth instant, the observed count at that cutoff is the larger number.

26. **Phase 2’s live regression closed in Phase 3.** The analytical engine was run on an authenticated Centaur snapshot. The counts from that review are observations, not engine constants.

27. **`hasMore` is the continuation signal.** Documented query semantics allow `nextCursor` when `hasMore` is false, so the token can later be used as `since`. By Then does not poll. A false `hasMore` stops the read even if `nextCursor` is present. A repeated cursor, or `hasMore` without a cursor, stops and marks the asset partial.

28. **Rate limits are not slept through.** A `429` is retried once only when `Retry-After` is a whole number of seconds from 0 through 2. A missing or longer delay stops. `401` and `403` are not retried. `503` and any other non-200 are provider failures, not a missing key.

29. **The acquisition plan is validated before any request.** One to three of BTC, ETH, and SOL. Absolute UTC bounds. Start not after end. Duration at most 48 hours, inside the documented feed window. An invalid plan is not rewritten and is not sent.

30. **Quota control is process-local.** Page budget two, feed limit 100, 20-second timeout, one shared in-flight read, and a 45-second ready cache. Exclusions, cutoff edits, and count edits do not call Centaur. There is no distributed limiter and no background poll.

31. **Source links stay withheld.** The feed guide explains how to render source text and permalinks. The public terms prohibit extracting, storing, or redistributing Public Content without a separate agreement, with a stricter rule for X-derived content. Until a written permission covers this app, the UI shows the numeric trader id, publication time, classification, and internal record id. It does not invent a URL.

32. **A sub-minute instant is shown with seconds.** Minute-aligned fixture times still render as HH:MM UTC. A live threshold such as 14:44:23 is not displayed as 14:44.

33. **A live read is an explicit action.** Choosing live mode or a preset fills a valid interval and does not call Centaur. Run investigation is the request. Changing the interval hides the previous rows. Cutoff, count, and exclusions recompute locally.

34. **The fault query is development-only.** Production builds ignore `?verify=provider-error`. In development, retry stays on the fault and does not load the fixture.

35. **A copied conclusion is not a source export.** Demo copy is labeled fictional. Live copy may include the session count, cutoff, and coverage, and it does not include source text, source URLs, or a trader roster. It is not a universal market fact.

36. **A directory id is displayed only from the read that returned it.** No historical id is filled in when the field is absent.

37. **Public live stays off until quota can be shared.** A workspace process may read Centaur, with one upstream investigation at a time and at most six per hour. A hosted process does not, unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and a shared budget store are both present.

38. **A hosted opt-in without a shared store is still a refusal.** Vercel Fluid Compute scales across instances, so the process-local counters are not the deployment limit. A process is hosted when `GROK_PROJECT_ID` or `VERCEL` is set. The direct Vercel project does not receive `GROK_PROJECT_ID`. Each upstream HTTP call takes one global unit and one visitor unit under a row lock ordered by bucket. One investigation may hold the global lease. If the store is absent or errors, the server does not call Centaur.

39. **The platform database is the shared quota store.** The owner enabled Grok Hosting's managed Postgres for the existing quota table. Auth stays off, and product server functions do not call `requireUserId`. `CENTAUR_QUOTA_DATABASE_URL` still wins when it is set. Otherwise the store uses `DATABASE_URL`. The public-live flag stays unset until a real quota connection and one bounded authenticated Centaur read are both observed.


