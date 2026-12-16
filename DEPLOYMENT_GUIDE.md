# Deployment guide

No secret values belong in this file.

## Hosting

By Then is a TanStack Start 1.170.1 application. The Vite config already uses the Nitro `vercel` preset. [Vercel’s TanStack Start guide](https://vercel.com/docs/frameworks/full-stack/tanstack-start) says that pairing runs server functions as Vercel Functions on Fluid Compute, which scales across instances. Process memory is not a deployment-wide limit. Do not move the app to Next.js.

Production project: `bythen` on team `marcjedanhiponia7-1036`.
Production URL: `https://bythen-mocha.vercel.app`.
Git: `https://github.com/ataraxia-arc/bythen.git`, production branch `main`.

The project environment list was empty on 2026-12-16. `CENTAUR_API_KEY`, `CENTAUR_QUOTA_DATABASE_URL`, and `CENTAUR_ALLOW_PUBLIC_LIVE` are not set. `CENTAUR_ALLOW_PUBLIC_LIVE` must stay unset. A paid database was not created.

The direct Vercel project does not receive `GROK_PROJECT_ID`. Runtime detection treats `VERCEL=1` as hosted anyway, so a key alone cannot open live reads.

The Grok workspace wrapper at the sandbox root is not the git repository. Its `npm run build` now builds `/workspace/bythen` and copies `.vercel/output` to the wrapper root, so a later platform publish ships this app instead of the empty shell. That wrapper change is not a git commit.

## Build and runtime

```text
npm test
npx eslint .
npx tsc --noEmit
npm run build
```

`npm run build` runs Vite and then `db:migrate`. Migrate skips itself when `DATABASE_URL` is unset. The product database stays off. Auth stays off.

Server functions read `process.env` at request time. `CENTAUR_API_KEY` must be a server environment variable, never `VITE_`.

## Environment variable names

| Name | Where | Purpose |
| --- | --- | --- |
| `CENTAUR_API_KEY` | Server runtime only | Centaur `x-api-key`. Absent means no fetch. |
| `CENTAUR_QUOTA_DATABASE_URL` | Server runtime only | Postgres connection for the shared request budget. Not `DATABASE_URL`. |
| `CENTAUR_ALLOW_PUBLIC_LIVE` | Server runtime only | Must be exactly `1` before a hosted process will consider a live read. |

Leave `CENTAUR_ALLOW_PUBLIC_LIVE` unset until the key is present, the quota database accepts connections, and a hosted read has been checked. Setting the flag without the quota URL still refuses the read.

The workspace preview (`GROK_PROJECT_ID` unset and `VERCEL` unset) is one `npm run dev` process. It may read Centaur when the key is in that process. It does not use the shared store. Vercel always sets `VERCEL`, so production and preview deployments on Vercel are hosted even when `GROK_PROJECT_ID` is absent.

## Quota

Shared budget, when the quota URL connects:

- 48 upstream HTTP calls per hour for the whole deployment, counting directory lookups, feed pages, and the one short retry.
- 12 of those calls per visitor. The visitor key is a hash of the forwarding address and user agent. It is not stored in the clear and it is not a login.
- One in-flight investigation globally, with a 210-second lease so a dead instance does not hold the lock forever.
- Same-window callers still share one in-flight promise and a 45-second ready cache. Those hits are not new calls.
- A store error, a lost lock, or a missing URL refuses the read. It does not fall open.

The account allowance cited from Centaur’s docs is 1000 requests per key per hour. 48 calls is the operational cap, not that account ceiling. There is no per-process guarantee on Fluid Compute, so the process-local cap of six investigations remains only as a second gate inside one instance.

## Owner action still required

In the Vercel project `bythen`, Settings → Environment Variables, add these as Sensitive, for Production and Preview, not as `VITE_` names:

1. `CENTAUR_API_KEY` — the existing Centaur key. This checkout does not have it. Do not paste it into git, chat, or a client variable.
2. `CENTAUR_QUOTA_DATABASE_URL` — a Postgres connection this project is allowed to use. Approving a free database is a separate decision. None was created here.

Do not set `CENTAUR_ALLOW_PUBLIC_LIVE` until a protected deployment has completed one bounded authenticated read. Redeploy after the variables exist. They are not applied to an already built deployment.

All of these, then set `CENTAUR_ALLOW_PUBLIC_LIVE=1` and redeploy:

1. `CENTAUR_API_KEY` on the server runtime.
2. `CENTAUR_QUOTA_DATABASE_URL` pointing at a database this project is allowed to use.
3. A hosted supported read and a hosted insufficient read, with corrections and exclusion, without printing source text.
4. Confirmation the browser bundle still has no key.

Until then the public deployment, if one is published, is a demonstration. Live Centaur stays off. Do not describe that deployment as a verified live release.

## Deploy

From an authorized Vercel account, import `ataraxia-arc/bythen`, framework TanStack Start / Nitro, build command `npm run build`, and set the server variables above. Do not put them in `vercel.json`. Production protection can stay on for the first authenticated check. Rollback is a Vercel promotion of the previous deployment, or a git checkout of `checkpoint/pre-phase-6` (`40b8d25c7f61b5dbf2e0c070aaa78a664a3eceae`) followed by a new deployment.

## Data-use restrictions

Derived conclusions may be copied. Source text, avatars, source URLs, and trader rosters are not shown and must not be added. By Then is not an official Centaur product. Centaur is the data provider.

## Known limitations

See `KNOWN_LIMITATIONS.md`. The shared budget is implemented and covered by simulated locks. It has not been executed against a real Postgres instance or a second server process.
