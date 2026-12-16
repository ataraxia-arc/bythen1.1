# By Then

Evidence intelligence for financial market narratives. A user states a time-bounded claim about how many tracked traders had reported opening a position, then checks that claim against structured records.

The signature interaction is bidirectional correction:

- Keep the cutoff, and set the trader count to the distinct qualifying traders published by that time.
- Keep the trader count, and move the cutoff to the earliest publication time at which the reviewed records reach that count.

This is not a price predictor, a trading terminal, or an execution verifier. Records describe reported or inferred activity. Demo mode uses the fictional fixture only. Live mode calls a server-side Centaur reader. On 2026-12-16 an authenticated read of the bounded BTC, ETH, and SOL feed succeeded. The key stayed on the server. Fixture rows were not mixed into that review. The field contract is `CENTAUR_DATA_CONTRACT.md`. The counting rules are `ANALYTICAL_ENGINE_SPEC.md`. The production reader is `PRODUCTION_API_SPEC.md`.

Phase 2 hardened that counter: distinct traders, publication time only, conservative coverage, and both corrections. It does not hardcode any live market result. Phase 3 made the reader validate, paginate, fail, and cache without changing the scorer. Phase 4 makes the investigation explicit: the user sets the UTC window, runs the read, and can correct, exclude, filter, and copy a qualified conclusion. It does not change the scorer. A new live read was not repeated in the Phase 4 checkout.

## Phase 0 claim

Since 08:00 UTC on 2026-01-15, at least 3 tracked traders had reported opening BTC longs by 09:00 UTC. Review end is 09:15 UTC.

Counts are derived by `analyzeDraft`. They are not hardcoded in the interface.
