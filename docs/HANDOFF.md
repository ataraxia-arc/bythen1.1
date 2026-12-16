# Handoff

Read this before changing By Then. Then read [STATE.md](STATE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [ROADMAP.md](ROADMAP.md), [DECISIONS.md](DECISIONS.md), [../ANALYTICAL_ENGINE_SPEC.md](../ANALYTICAL_ENGINE_SPEC.md), and [../PRODUCTION_API_SPEC.md](../PRODUCTION_API_SPEC.md).

## What you are looking at

A TanStack Start workbench. Demo data is a fictional fixture. Live Centaur is a server function that calls `https://api.centaur.io/v2` with `CENTAUR_API_KEY`. The browser cannot pass a URL. `analyzeDraft` scores both modes.

Repository: `https://github.com/ataraxia-arc/bythen` on `main`.

The export commit `9001020` (“Export from Grok”, 2026-12-16) contains the Phase 3 source. Handoff commit `3b385e1` added project memory. Phase 4 changes the workbench interactions and does not change the scorer. `checkpoint/pre-phase-5` is `2caf312`, the Phase 4.1 record, taken before the visual identity. Phase 5 is the editorial interface and the share card. `checkpoint/pre-phase-6` is `40b8d25`. `checkpoint/phase-6` is `69f84f3`, the fail-closed budget before the Vercel host-detection fix. Production is `https://bythen-mocha.vercel.app`. Phase 6.1 is conditional: no server key, no quota database, public live off. Read `DEPLOYMENT_GUIDE.md` and `PRODUCTION_VERIFICATION_REPORT.md`.

## Do this next, only if asked

Phase 7 is the demonstration, the submission write-up, and the public announcement. Do not start it until asked. Do not describe the current tree as a verified live deployment.

Still blocked:

- `CENTAUR_API_KEY` on Vercel project `bythen`, as a sensitive server variable. This checkout does not have the value.
- `CENTAUR_QUOTA_DATABASE_URL` on that same project. No paid database was created. A `VERCEL` process refuses to fetch until this store connects and `CENTAUR_ALLOW_PUBLIC_LIVE=1`.
- A fresh authenticated Centaur read after those two exist. Do not invent the result.
- Source permalinks, until a written redistribution permission is recorded.

## Do not do this

- Do not hardcode BTC 7, ETH 2, SOL 2, 14:44:23, or any other live count.
- Do not change the canonical fixture result (requested 3, observed 2, 09:07, `rec-e-0907`).
- Do not store source text, avatars, or source URLs.
- Do not prefix the Centaur key with `VITE_` or commit `.secrets/` or a filled `.env`.
- Do not refetch when the user excludes a row, changes the cutoff, or changes the count.
- Do not treat `nextCursor` as “fetch more” when `hasMore` is false.
- Do not auto-select an ambiguous directory match.
- Do not map `timeOfEvent` onto publication time.
- Do not turn on auth or the database.
- Do not delete `startup.sh`, `public/__grok/`, or `server/` while working in the Grok sandbox.
- Do not force-push. The remote already has history.

## How to run

```bash
npm install
npm run dev          # 0.0.0.0:8080, via scripts/with-app-env.mjs
npm run typecheck
npm test
npm run lint
npm run build
```

In the sandbox, `sh startup.sh` sources `.secrets/centaur.env` if that file exists, then starts the dev server only when port 8080 is down.

## Credential

- Name: `CENTAUR_API_KEY`.
- Local file: `.secrets/centaur.env`, mode 600, gitignored. Template: `centaur.env.example` and `.env.example`. Both are empty of secrets.
- Header: `x-api-key`, server only.
- Hosted deploys must set the variable themselves. That setting was not confirmed.
- `src/lib/auth/preview.ts` has a platform preview OAuth secret. It is not the Centaur key. Do not print it. Auth is off.

## Code map

- Scorer: `src/domain/analyze.ts`
- Fixture: `src/domain/fixture.ts`
- Normalizer: `src/domain/centaur-contract.ts`
- Read plan: `src/domain/centaur-read.ts`
- HTTP: `src/lib/centaur/client.server.ts`
- Cache: `src/lib/centaur/review-cache.ts`
- Server function: `src/lib/centaur/load-live.ts`
- Session: `src/state/workspace-store.ts`, `src/state/load-gate.ts`
- UI: `src/components/by-then/`

## Verified behavior to preserve

See [STATE.md](STATE.md) for the table. Short version: the 2026-12-16 live review completed BTC, ETH, and SOL; BTC keep-count kept the instant `2026-12-14T14:44:23.000Z`; excluding that source group moved support later without a new request; the fault screen did not show fixture rows.

## Tests that must stay green

- `src/domain/analyze.test.ts` — canonical fixture.
- `src/domain/analyze.adversarial.test.ts` — eligibility, ties, sub-minute cutoff, invariants.
- `src/domain/centaur-read.test.ts` — simulated pagination and failures. These JSON bodies are not live responses.
- `src/lib/centaur/client.server.test.ts` — missing key, a stand-in key on a simulated 403, and hosted refusal without a shared store. The stand-in is not a real key.
- `src/lib/centaur/shared-quota.test.ts` — simulated global lock and a fake Postgres transaction. Not two live servers.
- `src/lib/centaur/review-cache.test.ts`
- `src/state/load-gate.test.ts`

## Known limits

Process-local cache and a process-local cap of six upstream investigations per hour on the workspace preview. Hosted live stays off unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and `CENTAUR_QUOTA_DATABASE_URL` both work. No source links. A running server ignores a newly written key file until restart. Partial feeds are lower bounds. The account quota is finite (documented default about 1000 requests per hour, account-specific). The operational cap in code is 48 upstream calls per hour.

## Historical phase reports

[phases/](phases/).
