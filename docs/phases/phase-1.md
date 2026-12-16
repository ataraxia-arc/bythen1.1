# Phase 1 — Centaur live-data feasibility

Status: pass (2026-12-16).

An earlier note in this workspace said the key was missing and the phase was blocked. That note was superseded. An authenticated read later succeeded. The stale “key unset” wording must not be revived.

## Verified

- Unauthenticated `GET /v2/assets?assetRefs=BTC&limit=1` returned HTTP 401, error code `UNAUTHORIZED`. No asset id.
- With the server key, directory and feed reads for BTC, ETH, and SOL completed inside the 48 hours ending at the last completed UTC hour.
- Each of those symbols finished a feed page. The applied window matched the request.
- Source text was not stored. Rows were scored by the same engine as the fixture.
- The client bundle did not contain the key.

## Not verified in that pass

- Numeric asset ids were not displayed, so historical id notes were not re-confirmed.
- The hosted project environment was not inspected.

## Contract-shaped tests

Unit tests that feed JSON into the normalizer are simulated. They are not this live read. The files say so.
