# By Then audit remediation

Date: 2026-12-16. Parent checkpoint: `90c093c441cd81e997c890cb50ebff5038a45493` (`checkpoint/pre-phase-6-2`). This file is part of the remediation commit. It does not award a new audit score.

`analyzeDraft` was not replaced. The canonical demonstration is still BTC long, 2026-01-15, review 08:00–09:15 UTC, cutoff 09:00, requested 3, observed 2 (A and D), earliest support 09:07, record `rec-e-0907`.

## Release status

Not a verified live release. The public deployment can be updated with this revision, but authentic Centaur retrieval is blocked: this environment has no `CENTAUR_API_KEY`, no `CENTAUR_QUOTA_DATABASE_URL`, and `CENTAUR_ALLOW_PUBLIC_LIVE` is unset. Hosted live stays refused. Demo records are not substituted.

## Findings

| ID | Status | What changed | Evidence |
| --- | --- | --- | --- |
| P0.1 | BLOCKED | No credential was attached. The workbench now says, before a run, that this server has no Centaur credential. Hosted reads still require the public-live flag and a shared quota database. | Env names checked present/absent only. `classifyLiveGate` tests. Browser Live mode showed the refusal and zero demo rows. |
| P0.2 | RESOLVED AND VERIFIED | The public export contains the application files. It is no longer a gitlink. | Fresh clone of https://github.com/ataraxia-arc/bythen1.1 at `ed2aa6f77b0e8ee7f5409c670ae3ac87cf357668` after `npm ci`: script tests 193 passed and 4 skipped (platform skill docs are not in that checkout), source tests 163 passed, typecheck passed, lint passed, production build passed. Application repo: https://github.com/ataraxia-arc/bythen at `0e85718842e27cb7b3a1239b7ca25c6583cd980d`, plus this report commit. |
| P1.1 | RESOLVED AND VERIFIED locally | Loading says “Checking admission” until the server answers. A missing credential or quota gate is visible in the header and beside Run investigation. Failures stay next to that control. | Dev browser, Live mode, production preview. No authentic provider failure was available. |
| P1.2 | RESOLVED AND VERIFIED | Copied is true only while the copied text equals the current conclusion. Share text uses full UTC timestamps. | `remediation.test.ts`. Browser: clipboard contained 09:07, exclusion moved support to 09:11, the button returned to “Copy conclusion”. |
| P1.3 | RESOLVED AND VERIFIED | Below 1280px the result is first and the editor is behind “Edit the claim”. Narrow selection opens an inline inspector and scrolls it into view. | Document Y of the result lead: 1440 → 365, 1280 → 387, 1276 → 365, 768 → 365, 390 → 567, 360 → 567. Audit figures at the narrow widths were 1290–1967. At 390 the inline inspector was fully inside the 844px viewport. |
| P1.4 | RESOLVED AND VERIFIED | “Already counted” is not the ineligible filter. A populated zero-count review is “None by cutoff”, not “Empty retrieval”. “No manual exclusion” is not “included in the calculation”. | `remediation.test.ts` on the fixture, including cutoff 08:31. |
| P1.5 | RESOLVED AND VERIFIED in copy | Count unit is distinct tracked trader IDs. `writtenAt` is not historical availability. No cross-platform identity claim. Partial coverage stays a lower bound. | Methodology panel and share text. `2026-01-15` is in the qualified conclusion. |
| P2.1 | RESOLVED AND VERIFIED | The lead is “2 of 3 by 09:00 UTC” with “First support for 3: 09:07 UTC”. The guide does not open itself. | Desktop and mobile screenshots. One `h1`. No horizontal overflow at the widths above. |
| P2.2 | PARTIALLY RESOLVED | Row exclusion is a text action, not a repeated heavy outline. The publication stays the row’s subject. | Mobile inspector screenshot. No broader visual redesign. |
| P2.3 | RESOLVED BUT NOT FULLY VERIFIED | One `h1`. Count and time fields use `aria-invalid` and described-by. Exclude names the source group and time. The status line includes earliest support, so a 09:07 → 09:11 change is announced when the count stays 2. Focus moves to a surviving control if the active row leaves the filter. | Invalid 0 and an emptied time were checked in the browser. Focus return was not separately exercised in the browser. Not a conformance audit. |
| P3.1 | PARTIALLY RESOLVED | Internal scenario only. A recap that says “3 BTC longs by 09:00 UTC on 15 January 2026” is not supported. The qualified text says 2 of 3 by 09:00, first support at 09:07, fictional data, not a market fact. | The share text from the demonstration. No user interviews, timing claims, or demand evidence. |

## Verification run

- `npm test`: 163 passed, 0 failed.
- `npx tsc --noEmit`: passed.
- `npx eslint .`: passed.
- `npm run build`: passed. `DATABASE_URL` unset, so migration skipped.
- Production preview on the built app: canonical lead rendered, `?verify=provider-error` did not open the fault screen, console was empty, no horizontal overflow at 390px.
- Client static assets contain neither `x-api-key`, `api.centaur.io`, nor `CENTAUR_API_KEY`. The server function bundle still contains the Centaur client, which is where the request belongs.
- TanStack React Start in this install: 1.170.1.

## Quota

The Postgres quota store, row lock, visitor bucket, and in-flight lease are implemented and covered by unit tests against an in-memory client. Two independent database clients were not run against a real quota database. Do not describe multi-instance protection as operational.

## Owner action for live retrieval

Set these on the deployed server, not in the client:

1. `CENTAUR_API_KEY`
2. `CENTAUR_QUOTA_DATABASE_URL` pointing at a Postgres database the quota store can migrate
3. `CENTAUR_ALLOW_PUBLIC_LIVE=1` only after the first two work

Then run one bounded investigation and keep the normalized result. Do not turn the flag on to skip the quota gate.

## Editorial reuse

The demonstration conclusion can be pasted into a market recap as a qualified correction: the claimed cutoff does not reach three tracked trader IDs; the first supporting publication in this fictional review is 09:07 UTC on 2026-01-15. The text labels itself fictional and refuses source posts. That is as far as reuse was checked.
