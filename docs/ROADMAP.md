# Roadmap

Do not start a later phase unless the user asks.

## Done

### Phase 0 — Functional UI

Status: conditional pass (2026-12-16).

The workbench runs. The fixture is calculated, not hardcoded. Both corrections work. Exclusion and restoration recalculate. Invalid claims and incomplete coverage withhold verdicts. The provider-fault screen was checked in the browser: Retry stayed empty of fixture rows, and Return to demo restored the fixture.

### Phase 1 — Centaur feasibility

Status: pass (2026-12-16).

Authenticated `GET /v2/assets` and `GET /v2/feed` succeeded for BTC, ETH, and SOL inside a 48-hour window. An earlier unauthenticated assets call returned HTTP 401. Source text was not stored.

### Phase 2 — Deterministic engine

Status: pass (2026-12-16).

`analyzeDraft` is the only scorer. Adversarial tests and seeded invariants passed. The live regression that had blocked this phase was closed in Phase 3 on authentic rows. Observed counts were not hardcoded.

### Phase 3 — Production API

Status: pass (2026-12-16).

Server-only key, input validation, pagination stops, coverage diagnostics, failure classes, source-group exclusion, and a process-local quota cache. Production build and preview matched the demo baseline. Details: [phases/phase-3.md](phases/phase-3.md) and [STATE.md](STATE.md).

### Phase 4 — product interactions

Status: conditional pass (2026-12-16).

Explicit investigation, UTC windows, presets, corrections, filters, inspector, coverage, and qualified copying work on the existing engine. Source links stay off. Asset ids are shown only when a read returns them. Quota remains process-local. A new live Centaur read was not possible in this checkout. Details: [phases/phase-4.md](phases/phase-4.md).

### Phase 5 — visual identity

Status: pass for the interface (2026-12-16). Not a public live release.

Editorial identity, the publication timeline, correction emphasis, inspector, coverage, and a typeset 1200×630 share card are in the running workbench. `analyzeDraft` was not changed. Authenticated Centaur regression remains a Phase 6 gate because this checkout has no `CENTAUR_API_KEY`. Details: [../DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md).

## In progress

### Phase 6 — deployment and authenticated release check

The editorial build is on `https://bythen-mocha.vercel.app`. Live Centaur is not active. The server key is absent, and no shared Postgres was provisioned. Public live stays off.

## Explicitly out of scope unless a new request says otherwise

Real-money trading, predictions, a chatbot, accounts, payments, blockchain execution, source-text storage, scraping, and a multi-feature terminal.
