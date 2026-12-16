# Phase 4.1 verification report

Date: 2026-12-16.

Final revision this report describes: the commit that adds this file, on branch `phase-4-1-closure`, parent `583c9f9`, which itself sits on `5741855` (lint and quota) and `db08ef7` (Phase 4 workbench).

Status: **CONDITIONAL PASS**. Not a verified pass. The indispensable live-data journeys were not repeated because no `CENTAUR_API_KEY` was available.

Classifications: VERIFIED means this session executed it. SIMULATED means a controlled fake or contract-shaped response. DOCUMENTED means an earlier record, not re-run here. NOT VERIFIED means it was not shown. BLOCKED means a required input was absent.

## Repository

The working tree at the start of this session was `db08ef7` on `main`, one commit ahead of `origin/main` (`3b385e1`), matching `checkpoint/pre-phase-4`. That commit was not on GitHub. The sandbox filesystem was replaced during the session and the directory disappeared. It was recovered by pushing `db08ef7` to `origin/checkpoint/pre-phase-4.1` while the tree was briefly present, then cloning that branch after a later wipe. The closure changes were reapplied and pushed as `5741855` before further verification. A doc-only follow-up `583c9f9` is already on that remote branch.

`origin/main` was `3b385e1` when the closure branch was first pushed. Publishing the final commit fast-forwards `origin/main` along `db08ef7` → `5741855` → `583c9f9` → this report. That is not a force-push. The branch `checkpoint/phase-4-1-conditional` points at the same commit. It is not named `checkpoint/phase-4-verified`.

No secret is in the commit. `git` history was not rewritten.

## Credential

Root cause, observed rather than assumed: `CENTAUR_API_KEY` is not part of the platform-injected environment. This process environment did not have it. The dev server process that was already listening did not have it (name present: no; value not printed). `.secrets/` was absent. `startup.sh` sources `.secrets/centaur.env` only when it starts a server, and a sandbox replacement does not keep that gitignored file. GitHub Actions secrets for the private repo were not readable with the available token (HTTP 403). They would not flow into this sandbox even if they existed. There is no supported way here to make the key survive a replacement without putting it in git, which is forbidden.

Resolution: not persistent. Recovery procedure, still the only supported one: write `.secrets/centaur.env` with mode 600 containing `CENTAUR_API_KEY` and no `VITE_` prefix, then start through `startup.sh`. Hosted deployment sets the same name in the server environment. `centaur.env.example` and `.env.example` name the variable and do not hold a value.

Classification: BLOCKED for any check that needs the live API. The absence itself is VERIFIED.

## Requirement matrix

| ID | Expected | Method | Environment | Outcome | Evidence | Remaining limit | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | Repository recoverable | git rev-parse, push | local + GitHub private | `db08ef7` pushed, then closure commits | this file, branch `phase-4-1-closure` | `origin/main` may lag until the fast-forward in the same change | VERIFIED |
| R2 | `analyzeDraft` remains the only scorer | diff review | source | No change to `src/domain/analyze.ts` | `5741855` | none | VERIFIED |
| R3 | Canonical fixture: requested 3, observed 2, earliest 09:07, record `rec-e-0907` | source tests and browser | dev server | Observed 2, earliest 09:07 UTC, threshold id present, narrative "Only 2 qualifying traders…" | `analyze.test.ts`; browser eval | none | VERIFIED |
| R4 | Script tests | `npm test` first half | local | 197 passed, 0 failed | `.phase41-test.log` is local and gitignored | log is not in git | VERIFIED |
| R5 | Source tests | `npm test` second half | local | 143 passed, 0 failed | same run | includes new quota and session tests | VERIFIED |
| R6 | Typecheck | `npx tsc --noEmit` | local | exit 0 | session log | none | VERIFIED |
| R7 | Lint | `npx eslint .` | local | exit 0 | session log | none | VERIFIED |
| R8 | Empty catch | code fix | `src/lib/app-data/client.server.ts` | A malformed JWT payload now returns the same token hash the fall-through used. The connector still does not log the token. | lint exit 0 | Platform file, not a By Then route | VERIFIED |
| R9 | Production build | `npm run build` | local | exit 0, TanStack Start 1.170.1, migrate skipped because `DATABASE_URL` was unset | build log | not a hosted deploy | VERIFIED |
| R10 | Keep-count on the demo | browser | dev `127.0.0.1:8080` | Cutoff became 09:07 UTC, observed 3, status "Supported within reviewed records." | agent-browser eval | demo data, not live | VERIFIED |
| R11 | Exclude E, then restore | browser | dev | Earliest moved to 09:11 UTC with observed 3, then returned to 09:07 UTC | agent-browser eval | demo data | VERIFIED |
| R12 | Local corrections do not start a new retrieval | browser plus code | dev, no key | The ready result stayed on screen. Those handlers do not call `load()`. A mistaken live call would have replaced the demo with the missing-key state. | workspace store; browser | no packet capture | VERIFIED |
| R13 | Asset change does not keep the old verdict | source test | fixture | ETH withholds the count and the earliest time; the acquisition window is unchanged | `session-association.test.ts` A | not clicked in the browser this pass | SIMULATED |
| R14 | Window change hides the previous result until run | source test and existing store | unit | `acquisitionDiffers` is true and the phase is `awaiting_run` | `session-association.test.ts` B | not a live window | SIMULATED |
| R15 | Stale load cannot commit | source test | unit | A newer `begin()` wins | `load-gate.test.ts`, session test C–D, G–H | store wiring reviewed, not a hung browser request | SIMULATED |
| R16 | Display filter does not rescore | existing phase 4 test | unit | Qualifying filter leaves observed 2 | `phase4.test.ts` | not re-clicked this pass | SIMULATED |
| R17 | Fault, retry, return to demo | browser | dev `?verify=provider-error` | Error state, no trader A. Retry stayed on the error. Return to demo restored observed 2. | agent-browser eval | development only | VERIFIED |
| R18 | Production ignores the fault query | browser | preview `127.0.0.1:8081/?verify=provider-error` | No error state. Observed 2. Threshold id present. | agent-browser eval | preview, not a public host | VERIFIED |
| R19 | Keyless live run | browser | dev | Selecting Live armed the run and did not show trader A. Run reported the missing key and did not substitute the fixture. | agent-browser eval | no positive live read | VERIFIED |
| R20 | Authenticated BTC/ETH/SOL regression | live read | — | Not run | key absent | historical 2026-12-16 counts are DOCUMENTED, not constants | BLOCKED |
| R21 | Supported live claim and keep-count | live browser | — | Not run | key absent | prior BTC 7 / 14:44:23 record is DOCUMENTED | BLOCKED |
| R22 | Insufficient live claim | live browser | — | Not run | key absent | prior ETH 2 and SOL 2 are DOCUMENTED | BLOCKED |
| R23 | Exact live timestamp | live browser | — | Not run | key absent | deterministic sub-minute tests still pass | BLOCKED |
| R24 | Page budget, `hasMore`, duplicate cursor, bounds | existing simulated tests | unit | Still in the 143 | `centaur-read.test.ts` | not a live payload | SIMULATED |
| R25 | Hourly budget and single in-flight investigation | unit, mocked HTTP | local | Six 401 investigations allowed, the seventh did not fetch. A second window during an open read did not fetch. | `client.server.test.ts`, `upstream-budget.test.ts` | process-local only | SIMULATED |
| R26 | Hosted live default off | unit | `GROK_PROJECT_ID` set in the test only | No fetch. Message says live is off until a shared limit exists. | `client.server.test.ts` | not exercised on a real Vercel project | SIMULATED |
| R27 | Deployment-wide quota | — | — | Not implemented | decision 37 | Phase 6 | NOT VERIFIED |
| R28 | Derived share text | browser | dev | Text area started with the qualified conclusion, said fictional, and contained no `http` | agent-browser eval | clipboard success toast not confirmed | VERIFIED |
| R29 | Clipboard failure fallback | source plus UI | dev | The conclusion is in a readonly textarea whether or not the clipboard write works. A forced rejection was not scripted. | `verification-panel.tsx` | write-failure toast NOT VERIFIED this pass | DOCUMENTED |
| R30 | Source URLs and post text withheld | terms already recorded, UI | dev | Share text had no URL. Links stay off. | Centaur terms note in `DECISIONS.md` 31; browser | no new written permission | VERIFIED |
| R31 | Desktop and mobile render | smoke | dev 1280×800 and 390×844 | Status 200, title By Then, no console errors, no horizontal overflow, body text present | `bythen-preview.json` | placeholder share card remains; Phase 5 | VERIFIED |
| R32 | Production preview matches dev | smoke `--baseline` | `127.0.0.1:8081` | `divergesFromBaseline: false`, same body hash, no console errors | `bythen-built.json` | not a public URL | VERIFIED |
| R33 | Secret not in browser assets | scan of `.vercel/output/static` | build output | No `x-api-key`, `api.centaur.io`, or `CENTAUR_API_KEY` in static files. The server function chunk contains the header name and host, not a key value. | scan this session | hosted env still unknown | VERIFIED |
| R34 | Public hosted deployment | — | — | Not deployed from this session | — | do not claim it passed | NOT VERIFIED |

## What was not claimed

- Phase 4 is not a verified pass.
- The 2026-12-16 live counts (BTC 7, ETH 2, SOL 2, cutoff 14:44:23) were not reproduced and are not engine constants.
- An in-memory budget does not protect every production instance.
- `CENTAUR_ALLOW_PUBLIC_LIVE=1` must not be set just to make hosted live work. It does not add a shared quota.
- No original post link is available. An internal record id is not a source URL.

## Phase 5

Not started. The product can be redesigned only after a fresh authenticated read is actually repeated, or with the live gap still stated. The share-card placeholder is intentional until that phase.
