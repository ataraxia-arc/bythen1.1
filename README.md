# By Then

By Then answers one question: what did the reviewed evidence support by a publication cutoff?

A researcher states a claim: by a cutoff, at least K distinct tracked trader IDs had reported opening a position. The product scores that claim from Centaur publication times, shows how the distinct-trader count accumulated, names the earliest publication that reaches K, and can keep the cutoff or keep the count. Exclusions are a local sensitivity check. It is not a trading terminal, a price predictor, or financial advice.

The public interface does not load fictional records. The canonical 15 January 2026 fixture remains an internal test, and a development-only `?verify=engine` hook. Production builds ignore that hook.

Live workbench: [https://bythen.grok.me](https://bythen.grok.me)

Source: [https://github.com/ataraxia-arc/bythen1.1](https://github.com/ataraxia-arc/bythen1.1)

Centaur supplies the live feed. Opening the page does not spend a request.

## Ten-minute setup

Requirements: Node.js 22 and npm.

```bash
npm ci
npm test
npm run dev
```

`npm run dev` serves the workbench on port 8080. The page opens on a live investigation for the latest completed 48 UTC hours. Choose **Run investigation** to retrieve records. Nothing is sent before that.

The internal fixture, scored by `analyzeDraft` rather than a hardcoded sentence, is covered by `npm test`:

- Asset and direction: BTC long
- Review: 2026-01-15 08:00–09:15 UTC
- Cutoff: 2026-01-15 09:00 UTC
- Requested minimum: 3 distinct tracked trader IDs
- Result: 2 of 3 by 09:00 UTC
- First support for 3: 09:07 UTC
- Decisive record: `rec-e-0907`
- Accumulation steps: A, D, E, F. A’s second report is not a step.

Exclude `rec-e-0907` and first support for the requested 3 moves to 09:11 UTC. Keep cutoff rewrites the minimum to 2. Keep count moves the cutoff to 09:07. These edits do not call Centaur.

## Live Centaur

Nothing is requested until **Run investigation**. A read is at most 48 hours and two feed pages of 100 groups per asset.

Set these on the server only. Never prefix them with `VITE_`. Never commit a real value.

| Name | Role |
| --- | --- |
| `CENTAUR_API_KEY` | Centaur API key, sent only as a server `x-api-key` header |
| `CENTAUR_QUOTA_DATABASE_URL` | Optional dedicated Postgres URL for the shared request budget |
| `DATABASE_URL` | Platform Postgres. Used for the quota store when the dedicated URL is unset |
| `CENTAUR_ALLOW_PUBLIC_LIVE` | Must be `1` before a hosted process may call Centaur |

Local file, mode 600, gitignored: copy [centaur.env.example](centaur.env.example) to `.secrets/centaur.env`. Restart through `sh startup.sh` so the file is loaded. Names are also listed in [.env.example](.env.example).

The quota table is `bythen_upstream_quota` ([migrations/0002_upstream_quota.sql](migrations/0002_upstream_quota.sql)). The store creates it on first connect as well. A dedicated `CENTAUR_QUOTA_DATABASE_URL` wins. Otherwise the store uses the platform `DATABASE_URL`. Auth stays off. The quota rows are operational counters, not accounts.

A hosted process refuses the read unless the key, a working shared quota database, and `CENTAUR_ALLOW_PUBLIC_LIVE=1` are all present. The technical notes under Methodology name the release and keep those facts separate: no database configured, database unreachable, quota table missing, quota table present, public live disabled, and public live enabled. Opening the page only reads that state. It does not create the table or write a quota row. A deploy records shared enforcement on isolated `zverify:` rows, using two database connections, and does not charge the visitor budget. Do not turn the public-live flag on until that record exists for the release the public server reports. A preview process is not that evidence.

Without a credential, a run is refused and does not show fixture rows.

The accumulation chart plots the scorer’s distinct-trader series. It is not a price chart. Moving the cutoff inside an already retrieved review does not send another Centaur request.

## Checks

| Command | What it does |
| --- | --- |
| `npm test` | Application tests. Checks that only read Grok platform skill documents are skipped when that directory is not in the checkout. |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run build` | Production build. Migration and the quota check run when `DATABASE_URL` is set; both skip when it is unset |
| `npm run preview:restart` | Serves the built app on `127.0.0.1:8081` |

`?verify=provider-error` and `?verify=engine` are development hooks. Production builds ignore both. The engine hook loads the fictional fixture for regression checks. It is not part of the public product.

## What the count means

The unit is a distinct tracked trader ID in the reviewed records, not a verified person and not a post. A repeated eligible report is “already counted.” It is not an ineligible action. `writtenAt` is the publication clock. It is not proof the row was historically visible, and this app does not detect backfill. A partial read is a lower bound. A finished feed is still not the whole market. Source text and source URLs are not shown.

## Limits

Authentic Centaur retrieval on the public deployment requires the three server settings above. This repository does not claim that a hosted live read has been reproduced on the current revision. Historical live counts are observations, not constants. Do not set `CENTAUR_ALLOW_PUBLIC_LIVE=1` until both the credential and shared quota enforcement have been verified on that deployment. The public site at the URL above may still be an older revision until the owner publishes this one.
