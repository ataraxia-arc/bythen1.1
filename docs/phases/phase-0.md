# Phase 0 — Functional UI

Status: conditional pass (2026-12-16).

## What was built

A workbench that states a time-bounded claim, scores the fictional fixture, and can correct either side. Exclusion and restoration recalculate. Invalid claims and incomplete coverage withhold verdicts. Live mode does not display fixture rows when the read fails.

## Acceptance that was verified

- Canonical fixture calculated, not hardcoded: requested 3, observed 2, traders A and D, earliest 09:07 UTC, record `rec-e-0907`, status insufficient.
- Keep-count and keep-time both work on that fixture.
- Browser fault harness `?verify=provider-error`: the error is shown, Retry does not fill fixture rows, Return to demo restores the fixture. Re-checked during Phase 3.

## Condition

The pass is conditional only in the historical sense that the fault screen was an extra check. That check passed. No product work remains in Phase 0.

## Not claimed

The fixture is not market data. Traders A–F are labels. There are no source URLs.
