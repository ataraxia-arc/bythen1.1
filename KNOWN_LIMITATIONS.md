# Known limitations

- Demo mode is the eight-row fictional fixture, labeled as such. It covers BTC long from 08:00 to 09:15 UTC on 2026-01-15. ETH and shorts are selectable so incomplete coverage can be demonstrated. They do not have hidden fixture rows.
- Live mode does not display fixture rows. Selecting it does not call Centaur until Run investigation. On 2026-12-16 an earlier checkout completed one bounded BTC, ETH, and SOL review. Phase 4.1 still had no `CENTAUR_API_KEY` in the sandbox environment or in the running dev server. The platform does not inject that variable. A sandbox replacement drops gitignored `.secrets/centaur.env`. Hosted deployment must set the variable itself, and that setting was not confirmed. Counts from the earlier review are observations, not engine constants. A directory id is shown only when the loaded read includes it.
- Switching asset, moving the cutoff, changing the count, or excluding a source group did not send another Centaur request after the review was loaded.
- `timeOfEvent` is not mapped to a reported-open time. The feed schema describes it as a price-request time.
- Source text, avatars, and source URLs are discarded. Trader names are not stored. The timeline shows the numeric trader id. The result can name the internal record id that established a threshold. It cannot link to the underlying post. The feed guide describes rendering source text and permalinks. The public terms do not grant this app a redistribution right. That conflict is why links stay off.
- The claim clock for a live review is the absolute UTC window, including sub-minute instants. Display shows seconds when the instant is not on a minute boundary. Demo claims stay on 2026-01-15 HH:MM.
- The feed page budget is two pages of 100 groups per asset. Anything beyond that is partial coverage and a lower bound, not a complete market and not a negative finding.
- Quota protection on a hosted deployment is fail-closed. A hosted process is one with `GROK_PROJECT_ID` or `VERCEL` set. It does not call Centaur unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and the quota store connects. The store uses `CENTAUR_QUOTA_DATABASE_URL` when that is set, and otherwise `DATABASE_URL`. It counts every upstream HTTP call, caps the deployment at 48 calls per hour and each visitor hash at 12, and allows one in-flight investigation. If the store is missing or errors, no request is sent. The workspace preview remains one process: six investigations per hour, one at a time, a 45-second ready cache, and no shared store. There is no background poll.
- `startup.sh` loads `.secrets/centaur.env` only when it starts the dev server. A server that is already listening does not pick up a newly written key. The Vercel project `bythen` has no environment variables. `CENTAUR_API_KEY` is not in this checkout. The owner has to add that sensitive server variable. This session did not.
- A `429` is retried once only when `Retry-After` is 0–2 seconds. A longer reset is surfaced and not slept through.
- The original Phase 2 PDF was not in the repository, so it was not used as a source.
- `?verify=provider-error` is a development fault harness. A production build ignores it.
- The copied conclusion is text in the session. It is not a share-card image. Phase 5 owns that art.
- Exclusions, locks, and the draft die with the page. Nothing is saved.
- The timeline is a publication list, not a price chart. No market prices are loaded.
- Share-card art is the platform placeholder. Phase 5 owns the final identity.
- Loading is the first server render, then the fixture resolves. It is brief on a successful demo load.
- Clock entry uses the browser time control, stored as UTC. Demo claims use 2026-01-15. There is no second time zone.