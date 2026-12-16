# Centaur Builder Challenge

Official page: https://www.centaur.io/campaigns/builder-challenge
Checked 2026-12-16.

Submissions close Wednesday 16 December 2026, 23:59 UTC. Winner announced Tuesday 22 December. Open to anyone, solo or teams of up to four.

This file is a submission brief for the owner. It does not post, register, or send a message.

## What the rules require

1. A Centaur API key. Sign up at https://app.centaur.io/signup, then User settings → API Keys.
2. Register on the campaign page with the email on the Centaur account and an X handle, so the key can be upgraded to partner access.
3. A short screen recording of the product working with live Centaur data. Post it on X and tag @centaur_io.
4. A DM to @centaur_io with the post link and the live build or GitHub repository.

Judging is four equal parts: Centaur data drives the product; originality and reach; it works end to end on live data; a recording plus a README another builder can follow in about 10 minutes.

A demonstration that uses only the fictional 15 January 2026 fixture does not meet the live-data requirement. Do not record that fixture as if it were a Centaur retrieval.

## What is already true

- Live app: https://bythen.grok.me
- Public source: https://github.com/ataraxia-arc/bythen1.1
- The published server has a Centaur credential. Public live is still off. No authenticated read has been completed in this release.
- The product does not predict prices, verify brokerage fills, or claim to see every trader.

## Owner sequence

Do these in order. Stop if a step fails.

1. Publish the revision whose Methodology technical notes report a release id from the server.
2. Reload https://bythen.grok.me, open Methodology, and read the server release. The page and the server must name the same release.
   - “No database is configured”, “could not connect”, or “the quota table is not there” means the managed database is not ready. Do not set the public-live flag. The project already requests the hosting database. Publishing is what provisions it.
   - “The quota table is present” and “Shared enforcement was recorded for this release” are the database checks. Only then may `CENTAUR_ALLOW_PUBLIC_LIVE` be set to `1`.
   - A banner that only says public live is turned off does not, by itself, prove the database.
3. Only in that second case, add the published secret `CENTAUR_ALLOW_PUBLIC_LIVE` with value `1`. Adding a secret starts another deployment.
4. On the live site, choose Live, run one investigation, and keep the real asset window, page count, and scored result.
5. Record that session. Suggested shots:
   - The claim, as entered, before the run.
   - The observed distinct-trader count, the earliest supporting publication, and the coverage note, using the numbers on screen.
   - Keep cutoff or keep count, whichever the evidence supports.
   - Open the decisive row. Exclude it. Show the conclusion change. Restore it.
   - The qualified conclusion, then the public URL and the public repository.
6. Post the recording on X, tag @centaur_io, and DM @centaur_io the post, https://bythen.grok.me, and https://github.com/ataraxia-arc/bythen1.1.

## Draft post

Do not publish this until step 4 has real numbers. Replace the bracketed words with the investigation you just ran.

By Then checks a historical market claim against the time traders actually published it.

I asked whether [asset] [direction] had at least [count] distinct tracked trader IDs by [cutoff]. Centaur returned [pages] page(s) for [window]. [observed] qualified by the cutoff. The earliest publication that reaches [count] is [time].

Keeping the count moves the cutoff. Excluding the decisive record moves it again. Restoring it puts it back. The conclusion is a qualified reading of that review, not a price call and not every trader in the market.

https://bythen.grok.me
https://github.com/ataraxia-arc/bythen1.1

## Draft DM

By Then, for the Builder Challenge. Demo post: [link]. Live app: https://bythen.grok.me. Source: https://github.com/ataraxia-arc/bythen1.1
