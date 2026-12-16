# By Then — product

## Vision

By Then is an evidence-intelligence workbench. A person states a time-bounded claim about how many tracked traders had reported opening a position. The workbench checks that claim against structured records and can correct either side:

- Keep the cutoff, and set the trader count to the distinct qualifying traders published by that time.
- Keep the trader count, and move the cutoff to the earliest publication at which the reviewed records reach that count.

A supported result means the reviewed records contain enough distinct qualifying reports by the cutoff. It does not mean a market claim is proven, and it does not mean the reports are brokerage executions. Phase 4 makes that check an explicit investigation. The visual identity is still the neutral workbench.

## What this is not

- Not a price predictor.
- Not a trading terminal or an order router.
- Not financial advice.
- Not a chatbot.
- Not a place to store source posts, avatars, or social links.

## Hackathon objective

Show a working evidence loop on real Centaur feed data, with honest coverage when the feed is partial, and with a demo fixture that still proves the same math when the network is absent.

The objective that was accepted through Phase 3:

- One scoring function for demo and live rows.
- Server-only Centaur access.
- Bounded retrieval, explicit failure, and no fixture fallback.
- Both corrections, including sub-minute publication times.
- Session-local exclusion of a source group without another network call.

## Audience

A reader who wants to audit a claim, not a trader who wants a signal. The interface stays a workbench: claim, result, correction, timeline, inspector, methodology.

## Success, as verified

On 2026-12-16 the demo fixture still returned the canonical result, and an authenticated BTC/ETH/SOL review was scored by that same engine. Details and the limits of that verification are in [STATE.md](STATE.md).
