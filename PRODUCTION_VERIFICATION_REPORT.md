# Production verification report

Phase 6.1 status: **CONDITIONAL**. Not a verified public live release.

Checked 2026-12-16. Production URL: `https://bythen-mocha.vercel.app`. Vercel project `bythen`, team `marcjedanhiponia7-1036`. The deployment that was live at the start of this pass was commit `40b8d25` (editorial interface). `main` already contained the fail-closed store at `69f84f3` (`checkpoint/phase-6`). That revision treated only `GROK_PROJECT_ID` as hosted. The public project does not set `GROK_PROJECT_ID`.

## This pass

| Check | Evidence | Class |
| --- | --- | --- |
| Project env names | `filter_project_envs` for `bythen` returned no variables. Values were not requested. | Observed |
| Credential | `CENTAUR_API_KEY` unset in the process. `.secrets/centaur.env` absent. Not searched in other projects. | Observed |
| Shared database | `CENTAUR_QUOTA_DATABASE_URL` unset. `DATABASE_URL` unset. No paid store was created. | Observed |
| Host gate | A unit test with `VERCEL=1`, no `GROK_PROJECT_ID`, public live allowed, and no quota URL made zero fetches and returned the shared-budget refusal. | Simulated HTTP, stand-in key |
| Suites | Script tests 197 passed. Source tests 156 passed, including the new Vercel host case. `tsc --noEmit` passed. ESLint on the changed files passed. | Executed |
| Production build | `npm run build` exited 0. Nitro preset `vercel`, nodejs22.x. Migrate skipped because `DATABASE_URL` was unset. `.vercel/output/static` contained no `x-api-key`, `api.centaur.io`, `CENTAUR_API_KEY`, or `CENTAUR_QUOTA`. | Executed |
| Lock order | The reserve and lease statements use `ORDER BY bucket FOR UPDATE`. | Source, fake SQL client |
| Public live flag | Not set on the project. | Observed |
| Authentic Centaur read | Not run. No key. | Not executed |

## Earlier Phase 6 record

The table below is the previous pass. It is not this deployment.

## What was actually executed

| Check | Evidence | Class |
| --- | --- | --- |
| Repository | `origin` is `https://github.com/ataraxia-arc/bythen.git`. Branch `main`. Working tree was clean at `40b8d25`. Recovery branch `checkpoint/pre-phase-6` was pushed at that SHA before edits. | Observed |
| Vercel CLI | `vercel whoami` returned no credentials. | Observed |
| GitHub deployments | The token received HTTP 403 for deployments and secret names. `gh repo view` reports a private repo and an empty homepage. | Observed |
| Host model | Vercel’s current TanStack Start document says Nitro deployments use Fluid Compute and scale with traffic. A single process was not assumed. | Documentation |
| Script tests | `npm test` first stage: 197 passed, 0 failed. | Executed |
| Source tests | `npm test` second stage: 155 passed, 0 failed. The previous count was 143. The 12 new tests are the shared budget and the hosted fail-closed paths. | Executed |
| Lint and types | `npx eslint` on the quota files and `npx tsc --noEmit` exited 0. | Executed |
| Production build | `npm run build` exited 0. Nitro preset `vercel`, nodejs22.x. Migrate skipped because `DATABASE_URL` was unset. TanStack Start 1.170.1. | Executed |
| Client secret scan | `.vercel/output/static` has no `x-api-key`, `api.centaur.io`, `CENTAUR_API_KEY`, or `CENTAUR_QUOTA`. The server function file contains the Centaur URL. No key literal was found. | Executed |
| Canonical demo, local browser | Observed 2. Status: only 2 qualifying traders by the cutoff. Earliest threshold text: 09:07 UTC, record `rec-e-0907`. | Executed on `127.0.0.1:8080`, not a public host |
| Keep count, local browser | Cutoff field became `09:07`. Observed 3. Status: supported within reviewed records. | Executed locally |
| Exclude and restore after that lock | Excluding `rec-e-0907` moved the threshold text to 09:11 UTC, record `rec-f-0911`. Restoring it returned 09:07 UTC, `rec-e-0907`. | Executed locally. This was on the count lock, so the cutoff followed the count. |
| Exclude from the original 09:00 claim | `analyze.test.ts` still asserts that excluding E moves earliest support to 09:11 and the observed count stays 2. Restoring returns 09:07. | Executed unit test, not a new live feed |
| ETH coverage in the redesigned UI | Selecting ETH showed incomplete coverage, withheld the definitive earliest time, and said the demo fixture does not cover ETH. It did not say nobody traded. | Executed locally. This is the fixture gap, not a partial Centaur page. |
| Keyless live | The strip said live was selected and no request had been sent. Trader A was absent. Requests observed were Vite module URLs, not `api.centaur.io`. | Executed locally |
| Production preview | `127.0.0.1:8081` matched the dev body hash. `divergesFromBaseline` was false. `?verify=provider-error` still showed trader A. No `api.centaur.io` request. | Local production artifact, not a public deployment |
| Viewports | Smoke at 1280 and 390: no horizontal overflow, no console errors, title “By Then”. Extra checks at 1440, 768, and 360 during the interaction script: no horizontal overflow. | Local only |
| Favicon and card | `/favicon.svg` and `/og.jpg` returned 200. `og.jpg` was 33824 bytes. Brand check reported no warnings. | Local server |
| Shared budget race | 20 parallel in-memory reservations with a global limit of 1 produced exactly 1 admission. Two parallel leases produced exactly 1 holder. A fake Postgres client required `FOR UPDATE` and refused the second call. A thrown driver error containing a connection string was not copied into the snapshot. | Simulated. Not two OS processes and not a real database. |
| Hosted flag without a store | With `GROK_PROJECT_ID` and `CENTAUR_ALLOW_PUBLIC_LIVE=1` and no quota URL, fetch count was 0. | Unit test |
| Per-call charge | A hosted read with a store that allows two reservations made two fetches (directory, then feed) and stopped before the third. | Unit test with a fake HTTP response |

## What was not executed

- No public deployment URL.
- No server runtime was inspected for `CENTAUR_API_KEY`. The sandbox environment does not have it. `.secrets/centaur.env` is absent.
- No `CENTAUR_QUOTA_DATABASE_URL` was provisioned. Enabling the platform `DATABASE_URL` would fight the auth-off fail-closed rule, and a new paid database was not authorized.
- No authenticated Centaur read on this revision. Earlier BTC, ETH, and SOL counts in `PHASE_STATUS.md` stay historical.
- No hosted supported or insufficient journey.
- No second process was started to prove the lease across machines.
- `CENTAUR_ALLOW_PUBLIC_LIVE` was not turned on for any deployment.

## Release classification

The demo, the scorer, the production build, and the fail-closed hosted gate are in place. The definitive live release is blocked until an authorized host has the server key and a working shared budget, and until those hosted journeys are run on that deployment.
