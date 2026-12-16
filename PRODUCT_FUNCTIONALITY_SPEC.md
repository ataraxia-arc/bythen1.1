# Product functionality

Phase 4 record. The scorer is still only `analyzeDraft`. This file describes the workbench a person can operate. It is not a second counting specification.

## Checkpoint

- Before this phase: local branch `checkpoint/pre-phase-4` at `3b385e10a09041e5bdba3abaea737318e062322f`.
- Remote `origin/main` was that same commit when the phase started. This phase was not pushed.

## Journeys

1. Open By Then and read what a cutoff claim means.
2. Stay on the fictional demonstration, or select live Centaur.
3. Choose asset, direction, review start, cutoff, review end, and the requested distinct-trader count.
4. Run the investigation. Live mode does not call Centaur until that action.
5. Read the result, coverage, and provenance.
6. Keep the cutoff or keep the count. Unlock releases the lock.
7. Exclude a source group, or restore one group, or restore all. The count updates locally.
8. Filter the timeline. The count does not change.
9. Inspect a record. The original post is not linked.
10. Copy a qualified conclusion.
11. Start another investigation.

The optional guide uses the fictional example and can be dismissed. It does not call those traders Centaur sources.

## What is implemented

- Structured claim, UTC clock, multi-date live bounds, inline validation, no silent rewrite of an invalid interval.
- Presets: canonical demonstration, recent 24 hours, recent 48 hours, three-trader threshold. Live times are computed from the current clock. A preset does not assert the claim.
- Explicit states: ready, retrieving, complete, partial, empty, unavailable, provider error, invalid claim.
- Demo and live stay separate. A failed or unsent live read does not show fixture rows.
- Both corrections, including a zero observation that does not write a positive count, and ties that stay “at least K”.
- Timeline markers for review start, cutoff, review end, and the decisive publication when one may be claimed.
- Display filters: all, qualifying, ineligible, later, excluded.
- Inspector: record id, source group, trader id, asset, direction, classification, publication time, cutoff relationship, flags, exclusion. `timeOfEvent` is not described as an execution time.
- Directory id is shown only when that read returned one.
- Coverage states the requested and applied window, retrieval time, pages, usable and unresolved rows, and that a finished feed is not the whole market.
- A partial review can prepare a narrower interval. It does not send that read by itself.
- Clipboard copy of a qualified conclusion, with the text left on screen if the clipboard fails. Live copy includes the session count and withholds source text and URLs.
- `?verify=provider-error` runs only when the development build is active. Production ignores it.

## Acquisition versus local recalculation

A live run sends BTC, ETH, and SOL for the chosen window, at most 48 hours, after validation. Asset, direction, cutoff, count, exclusion, restoration, and timeline filters then use the loaded rows. Changing the review start or end hides those rows until the next run. The process cache reuses a ready snapshot only for the same window. It does not coordinate across processes.

## Verification matrix

| Journey | How it was checked | Result |
| --- | --- | --- |
| A. Canonical demonstration | Browser: observed 2 at 09:00, keep-count to 09:07, exclude E, cutoff 09:11, restore, filter leaves the count | Passed |
| B. Supported live claim | Not re-run. No `CENTAUR_API_KEY` in this checkout | Not reconfirmed |
| C. Insufficient live claim | Not re-run. Same reason | Not reconfirmed |
| D. Partial coverage | Simulated feed tests, plus the narrower-window action | Simulated pass |
| E. Provider failure | Dev hook in the browser; production preview ignored the hook; unit tests for 401, 403, 429, timeout | Passed |
| F. Rapid changes | Load gate, plus an in-flight read is invalidated when the interval or mode changes | Passed in code and unit test |
| G. Cross-date precision | Live UTC date and time fields; keep-count still uses the full instant | Implemented; live instant not re-fetched |
| H. Sharing | Unit test for the fictional conclusion; control present in the result panel | Passed for the fixture |

Script tests and source tests are different files. They are not one combined count. Phase 4 recorded 197 script tests and 135 source tests. The Phase 4.1 re-run is 197 script tests and 143 source tests, 0 failures. Lint is clean.

## Limitations

- No written permission to show source URLs or source text.
- Quota is process-local: one upstream investigation at a time, and at most six per hour. A hosted process does not call Centaur unless `CENTAUR_ALLOW_PUBLIC_LIVE=1`. That flag is still not a shared limit.
- Hosted `CENTAUR_API_KEY` was not confirmed.
- Share-card art stays the platform placeholder until Phase 5.

## Phase 5

Premium visual identity and a custom share card. Not started.
