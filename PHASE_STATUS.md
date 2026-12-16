# Phase status

## Phase 6.1 — Live production activation

Status: CONDITIONAL (2026-12-16). Not a verified live release.

Production URL `https://bythen-mocha.vercel.app` serves the editorial demonstration. The Vercel project `bythen` has no environment variables. `CENTAUR_API_KEY` is not in this checkout, `.secrets/centaur.env` is absent, and no Postgres was provisioned. `CENTAUR_ALLOW_PUBLIC_LIVE` was not set.

The direct Vercel runtime does not receive `GROK_PROJECT_ID`. Host detection now also treats `VERCEL=1` as multi-instance, so a future key cannot fetch until the public-live flag and `CENTAUR_QUOTA_DATABASE_URL` both work. Row locks are ordered by bucket. Script tests 197 and source tests 156 passed. Typecheck and lint on the changed files passed. That behavior is unit-tested with a stand-in key and a fake store. It was not executed as two Vercel instances against a real database, and no authenticated Centaur read was made.

Recovery before this change: `checkpoint/phase-6` at `69f84f3`. Do not use `checkpoint/phase-6-verified`.

## Phase 6 — Production deployment

Status: BLOCKED (2026-12-16). Not a public live release.

`checkpoint/pre-phase-6` is `40b8d25c7f61b5dbf2e0c070aaa78a664a3eceae` on the remote. Vercel CLI has no credentials. `CENTAUR_API_KEY` is not in this sandbox. Hosted live stays off unless `CENTAUR_ALLOW_PUBLIC_LIVE=1` and `CENTAUR_QUOTA_DATABASE_URL` both work; the flag alone no longer opens the gate. The shared budget is implemented and tested with a simulated lock, not against a real second instance. Script tests 197 and source tests 155 passed. Typecheck, lint, and the production build passed. The local production preview matched the demo. See `PRODUCTION_VERIFICATION_REPORT.md` and `DEPLOYMENT_GUIDE.md`.

## Phase 5 — Visual identity

Status: PASS for the interface (2026-12-16). Not a verified public live deployment.

The workbench uses the editorial system in `DESIGN_SYSTEM.md`: ivory and carbon, Newsreader and Public Sans, a cutoff mark, and a typeset share card. The canonical demo still shows observed 2 at 09:00 UTC and earliest support at 09:07. Keep count moves the cutoff to 09:07. Excluding E moves that support to 09:11. Restoring E returns 09:07. The provider-fault screen shows no fixture traders. Live mode, without a key, says no request has been sent and does not show demo rows. `analyzeDraft` was not edited. `CENTAUR_API_KEY` was absent, so the authenticated regression stays open for Phase 6.

## Phase 4.1 — Verification closure

Status: CONDITIONAL PASS (2026-12-16). Not a verified pass.

The recoverable revision is on `phase-4-1-closure`. Lint is clean. Script tests 197 and source tests 143 passed. Typecheck and the production build passed. Demo corrections, exclusion, restoration, fault recovery, and a keyless live run were checked in the browser. Production ignored `?verify=provider-error`. Hosted live stays off unless `CENTAUR_ALLOW_PUBLIC_LIVE=1`, and that flag is not a multi-instance quota. `CENTAUR_API_KEY` was not in this sandbox, so supported and insufficient live claims were not re-run. See `PHASE_4_1_VERIFICATION_REPORT.md`.

## Phase 4 — Product interactions

Status: CONDITIONAL PASS (2026-12-16). Not upgraded.

The investigation can be composed, run, corrected, challenged, filtered, inspected, and copied. Demo and live stay separate. The fault query is development-only. An authenticated Centaur read was not repeated on this revision. Source links were not added.

## Phase 3 — Production API

Status: PASS for the reader and its simulated failures (2026-12-16). Credential persistence across sandbox replacement is not solved. Quota is process-local, with hosted live off by default.

Authenticated reads succeeded in the earlier session. The analytical engine scored the returned rows. Input validation, pagination stops, coverage diagnostics, failure classification, source-group exclusion, and process-local quota controls are implemented and tested. The canonical fixture is unchanged. No secret is in the client bundle.

## Phase 2 — Deterministic analytical engine

Status: PASS for the unchanged scorer (2026-12-16). The canonical fixture and adversarial tests passed again. A fresh authenticated regression of this server revision was not run.

The earlier live regression, same engine: default BTC cutoff observed 7 qualifying traders. The requested count of 3 was first reached at 2026-12-14 14:44:23 UTC, record `centaur-e-1586872`. Keep-count moved the cutoff to that instant and the observed count became 3. Excluding that source group moved the earliest support to 2026-12-14 14:58:09 UTC. ETH observed 2. SOL observed 2. Those numbers are that retrieval, not constants. They were not reproduced in Phase 4.1.

## Phase 1 — Centaur live-data feasibility

Status: PASS on the 2026-12-16 authenticated feasibility record. Not re-executed in Phase 4.1.

`GET /v2/assets` and `GET /v2/feed` were read with the server key for BTC, ETH, and SOL over the 48 hours ending at the last completed UTC hour. An earlier unauthenticated assets call returned HTTP 401 `UNAUTHORIZED`.

## Phase 0 — Functional UI foundation

Status: PASS (2026-12-16). The error-recovery condition was checked again in the browser on this revision: the fault showed, Retry did not load fixture rows, and Return to demo restored observed 2.

## Historical verification, before Phase 4.1

These lines are the earlier session. They are not a claim that Phase 4.1 repeated the live read.

- `npx tsc --noEmit` — passed.
- `npm test` — 125 source tests at that time, 0 failures, plus the script suite, 0 failures.
- `npm run build` — passed. TanStack Start 1.170.1.
- Browser, live: supported BTC claim for 2026-12-14 07:00 UTC through 2026-12-16 07:00 UTC. 3 feed pages, 56 usable rows, 0 unresolved. Keep-count moved the cutoff to 2026-12-14 14:44:23 UTC. Excluding that source group moved earliest support to 2026-12-14 14:58:09 UTC without another Centaur request.
- Client production assets from that build did not contain the key, `x-api-key`, or `api.centaur.io`.
- Production preview matched the dev demo. That preview process had the server key. A second live read was not sent from it.

## Phase 4.1 commands, this revision

- `npm test` — 197 script tests, 143 source tests, 0 failures.
- `npx eslint .` — exit 0.
- `npx tsc --noEmit` — exit 0.
- `npm run build` — exit 0. Migrate skipped because `DATABASE_URL` was unset.
- Browser, dev: canonical observed 2 and 09:07; keep-count observed 3 at 09:07; exclude E to 09:11; restore to 09:07.
- Browser, dev fault: error, no trader A, retry stayed empty, return to demo restored observed 2.
- Browser, dev live without a key: no fixture rows.
- Production preview: `divergesFromBaseline: false`. `?verify=provider-error` still showed observed 2.
- Static client assets: no `x-api-key`, no `api.centaur.io`, no key value.
