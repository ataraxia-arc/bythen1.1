# Current state

Updated 2026-12-17. This file records what was verified. It is not a wish list.

## Live-first workspace

This checkout removes Demo mode, the fictional walkthrough, and fixture presets from the public interface. The page opens on a recent UTC investigation and retrieves nothing until Run investigation. The accumulation chart plots `explanation.accumulation` from `analyzeDraft`. It does not score records itself. The 15 January 2026 fixture stays in tests and in the development-only `?verify=engine` hook. Production builds ignore that hook. Accounts stay off.

This revision has not been published. https://bythen.grok.me was last observed serving the client built from `1788b2f`. Do not describe that host as this revision. The technical notes in this source name a build release and a read-only database state. Those sentences are evidence only when the public server returns this release. A skipped local quota check is not hosted verification.

## Audit remediation

The scorer is unchanged. On 2026-12-16 the published live gate returned `hosted-off`: the Centaur credential is present on that server, the process is hosted, and `CENTAUR_ALLOW_PUBLIC_LIVE` is not `1`. That sentence proves a connected quota store only on the revision that checks the store first. The deployed client matched `1788b2f`, which reports the flag before the store, so managed Postgres was not established. A live run was refused and did not substitute demo records. No authenticated Centaur read has been made for the current revision. Do not set `CENTAUR_ALLOW_PUBLIC_LIVE=1` until both the credential and shared enforcement are verified on the host that will serve them. The Builder Challenge closed 16 December 2026, 23:59 UTC.

## Product

By Then is an operable evidence workbench with the editorial interface. Demo and live modes share `analyzeDraft`. A fresh authenticated Centaur read was not run for this revision. Hosted live requires a shared quota database. Historical live counts below are observations from an earlier session, not constants.

## Canonical fixture (verified by tests and browser)

On the demo date 2026-01-15, BTC long, review 08:00–09:15 UTC, cutoff 09:00, requested count 3:

- Status: insufficient.
- Observed distinct traders: 2 (A and D).
- Earliest publication that would reach 3 traders: 09:07 UTC.
- Threshold record: `rec-e-0907`.

These values are calculated. Do not hardcode them in the UI.

## Authenticated Centaur retrieval (verified in the browser)

Server clock window: 2026-12-14 07:00 UTC through 2026-12-16 07:00 UTC. Requested and applied bounds matched. Three feed pages. 56 usable rows. 0 unresolved rows. The review was marked complete for the retrieved feed, which is still not the whole market.

Default claim cutoff was 12 hours before the end (2026-12-15 19:00 UTC), requested count 3.

| Asset | Observed qualifying traders | Result |
| --- | --- | --- |
| BTC | 7 | Supported. Count of 3 first reached at 2026-12-14 14:44:23 UTC, record `centaur-e-1586872`. Traders included 90, 3205, 69, 3155, 84, 1641, 1670. |
| ETH | 2 | Insufficient. Traders 90 and 69. No time reaches 3. |
| SOL | 2 | Insufficient. Traders 3205 and 69. No time reaches 3. |

Keep-count on BTC moved the cutoff to 2026-12-14 14:44:23 UTC and the observed count became 3. Excluding that source group moved earliest support to 2026-12-14 14:58:09 UTC, still 3 traders (90, 3205, 3155), with no additional Centaur request.

These numbers are this retrieval. They are not engine constants. Numeric directory asset ids were used on the server and were not returned to the browser, so older id notes (for example “BTC is 1”) were **not** re-verified as displayed facts.

The server logged two sanitized `ready` lines (3 pages, 56 records, about 1.3s each). The second followed a module reload, which clears the process cache. The log did not contain the key. A further exclusion did not add a third call.

## Credential

Verified in this workspace:

- `.secrets/centaur.env` exists, mode 600, gitignored, one assignment, value length 75, prefix consistent with a Centaur key. The value is not in git.
- After a restart, the dev server process had that variable.
- The production preview process, started with the same environment, also had it. That process was not asked to call Centaur.
- Client production assets did not contain the key, `x-api-key`, or `api.centaur.io`.
- Tracked files do not contain the key value.

Not verified:

- Whether the hosted Vercel project has `CENTAUR_API_KEY` set. Do not claim that it does.

## Failure handling (verified)

- `?verify=provider-error`: fault text, no trader A, no observed count. Retry stayed on the fault. Return to demo restored Insufficient and observed 2.
- Simulated unit tests, not live calls: missing key, `401`, `403`, long `429`, short `429` retried once, `503`, timeout, network drop, bad envelope, `hasMore: false` with `nextCursor` present, repeated cursor, clamped applied window, empty complete feed, source-group exclusion.

## Checks recorded with the Phase 3 implementation

These were run before this documentation commit. The migration commit re-runs them; the result of that re-run is in [Validation this migration](#validation-this-migration).

- `npx tsc --noEmit` passed.
- `npm test`: 125 source tests, 0 failures, plus the script suite, 0 failures, before `AGENTS.md` was briefly truncated. That truncation was restored.
- `npm run build` passed. TanStack Start 1.170.1, above the 1.168.60 floor.
- Browser smoke, demo, desktop and mobile: visible content, no console errors, no horizontal overflow.
- Production preview matched that baseline (`divergesFromBaseline: false`).

## Assumptions

- The public Centaur docs read on 2026-12-16 still match the API this server calls. Pagination and rate-limit behavior were checked against those docs and against the live read’s completeness, not against a published OpenAPI diff in this commit.
- A feed page that finished with `hasMore` not true, a matching applied window, and no unclassifiable rows is what the code treats as complete. This session did not print the raw `nextCursor` from the live response.

## Unresolved

- No written permission to display source URLs or source text. The inspector says the original post is not linked.
- A directory id is shown only when the read that is loaded returned it. This checkout did not perform that read.
- Quota control does not cross processes and does not survive a reload.
- `startup.sh` will not reload a key into an already healthy server.
- Share-card art is the platform placeholder on purpose.
- This checkout has no `CENTAUR_API_KEY`, so the 2026-12-16 live counts were not reproduced.

## Phase 5 checks

The interface pass on 2026-12-16 did not change `analyzeDraft`. Browser, after hydration:

- Demo, BTC long, cutoff 09:00: observed 2, earliest support 09:07 UTC.
- Keep count: observed 3, cutoff 09:07 UTC.
- Exclude the 09:07 source: cutoff and earliest support 09:11 UTC.
- Restore: 09:07 UTC.
- `?verify=provider-error`: fault copy, no observed count, no trader A.
- Live selected with no key: “No request has been sent. Demo records are not shown.”
- No horizontal overflow at 1440, 1280, 768, 390, and 360.

Script tests 197 and source tests 143 passed after the share-card files were added. The plugin tests that assume an unbranded workspace now pass an empty `cwd`, so this app’s `public/og.jpg` does not change their assertions.

Not done: a new authenticated Centaur read. Phase 6.

## Phase 4 checks

Commands run in `/workspace/bythen` on 2026-12-16. Script tests and source tests are separate files. Do not add them into one count.

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed. |
| `npm test` | Passed. Script suite 197 tests, 0 failures. Source suite 135 tests, 0 failures. |
| `npm run lint` | Exit 1. The same pre-existing empty `catch` in `src/lib/app-data/client.server.ts`. |
| `npm run build` | Passed. TanStack Start 1.170.1. |
| Dev and production smoke | Passed after hydration. No console errors, no horizontal overflow. Production matched the dev text. `?verify=provider-error` faults only the dev server. |
| Browser journey A | Observed 2, keep-count 09:07, exclude E moves the cutoff to 09:11, restore returns 09:07. A timeline filter left the count unchanged. |
| Live without a key | The run reported the missing key and did not show fixture rows. |

## Phase 4.1 checks

Re-run on 2026-12-16 after the lint and quota closure (`5741855` and the doc update that follows it). The Phase 4 table above is the earlier pass. It is not rewritten.

| Command | Result |
| --- | --- |
| `npm test` | Passed. Script suite 197 tests, 0 failures. Source suite 143 tests, 0 failures. |
| `npm run lint` | Passed. The connector `catch` now returns the same hash fallback as the path below it, so `no-empty` is gone. |
| `npm run build` | Passed. `DATABASE_URL` unset, so migrate skipped. |

Hosted live reads stay off unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and `CENTAUR_QUOTA_DATABASE_URL` both work. `VERCEL=1` counts as hosted even when `GROK_PROJECT_ID` is unset. The public project `bythen` has neither variable and has no `CENTAUR_API_KEY`. The flag was not turned on. No new authenticated Centaur read was made.

Browser, after that re-run, on the same code: demo keep-count moved the cutoff to 09:07 UTC and the observed count to 3; excluding `rec-e-0907` moved the earliest time to 09:11 UTC; restore returned 09:07 UTC. The fault query showed an error with no trader A, Retry stayed there, and Return to demo restored observed 2. Production preview on `127.0.0.1:8081` ignored `?verify=provider-error` and still showed observed 2. Static client assets did not contain `x-api-key` or `api.centaur.io`. This checkout still had no `CENTAUR_API_KEY`; the credential notes above are the earlier session, not this one.

## Validation this migration

Commands run on 2026-12-16 while preparing the GitHub handoff commit. No product behavior was intended to change. `ignoredNonOpenings` in the feed normalizer was switched from `let` to `const` because it is never reassigned. It still returns 0.

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed (`tsc --noEmit`). |
| `npm test` | Passed. Script suite 197 tests, 0 failures. Source suite 125 tests, 0 failures. |
| `npm run lint` | Exit 1. One remaining error: `src/lib/app-data/client.server.ts:281` empty `catch` (`no-empty`). Pre-existing App Builder connector code. Not changed. |
| `npm run build` | Passed. Nitro/Vercel output generated. `DATABASE_URL` unset, so migrate skipped. Bundler notices about `"use client"` did not fail the build. |

Remaining lint error, not changed:

- `src/lib/app-data/client.server.ts:281` — `no-empty` on an empty `catch`. That file is App Builder connector plumbing. By Then does not call it. It was left as-is.

TanStack Start version previously checked at 1.170.1, above 1.168.60. Not re-queried in this documentation pass unless the build log repeats it.

Browser smoke was not repeated for this documentation-only commit. The Phase 3 browser results in the section above still stand.
