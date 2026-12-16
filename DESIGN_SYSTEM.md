# Design system

Phase 5 visual identity for By Then. The scorer and the Centaur reader are unchanged. This file is the design contract.

## Brand

Wordmark: `by then`, Newsreader italic, sentence case in the product, title case `By Then` in the document title and share card.

Statement, used once at the top of the workspace: “What did the evidence support, by then?”

Supporting line, used in methodology and metadata, not repeated on every panel: “Examine reported market activity, reconstruct its publication timeline, and challenge the evidence behind a claim.”

Mark: a carbon square, an ivory block before a vertical ochre rule, an open block after it. The rule is the cutoff. Before counts. After does not. Favicon: [public/favicon.svg](public/favicon.svg). Share card: [public/og.jpg](public/og.jpg), 1200×630, typeset, no invented market statistics. Identity: [src/lib/og/site.json](src/lib/og/site.json).

Centaur is named as the data provider. The mark is not Centaur’s, and the product does not present itself as an official Centaur application.

## Typography

- Display: Newsreader Variable, for the wordmark, section titles, and the observed count.
- Interface: Public Sans Variable.
- Identifiers: `ui-monospace` for record and source-group ids.
- Counts and timestamps: `tabular-nums`.

Both families are shipped with `@fontsource-variable`. No extra network font request.

## Color

Tokens live in [src/styles.css](src/styles.css).

| Token | Value | Use |
| --- | --- | --- |
| Ivory | `#F7F5EF` | Page |
| Paper | `#FFFFFF` | Fields and the share text |
| Carbon | `#171717` | Text, rules, primary buttons |
| Graphite | `#5C5C58` | Secondary text |
| Ochre | `#916526` | Cutoff rule, changed-value underline |

Graphite is darker than the first suggestion `#777773` so small text on ivory stays readable. Ochre is a rule and an underline, not small body text.

Semantic meaning is a word plus a shape or a rule, never color alone:

- Supported: green rule `#1B4332` on `#E7EFE9`, plus the status sentence.
- Insufficient or invalid: ochre rule on `#F4EBDD`, plus the status sentence.
- Partial coverage: graphite rule on ivory.
- Error: `#7A2E2E` on `#F6E8E6`, plus “The read failed”.
- Excluded: boxed mark and a line through the trader, plus the word excluded.

Corners are square. Sections are separated by a carbon or hairline rule, not by a stack of cards.

## Layout

Desktop, from about 1280px: claim, result, inspector. The result column holds the number, the two corrections, the publication timeline, then coverage and the qualified copy. The inspector sticks beside the result.

Below that width the same blocks stack: claim, result, corrections, timeline, inspector, methodology.

The observed count is the largest type on the page. It is a count of distinct qualifying traders, labeled as such.

## Interaction

Keep cutoff and keep count sit side by side. The active lock takes an ochre top rule and an ochre underline on the value that changed.

The timeline is a publication axis. A filled square is a qualifying trader, an open circle a repeated report, a tick an ineligible action, an ochre outline a publication after the cutoff, a hollow box an exclusion. The ochre vertical is the cutoff. The list under the axis is the accessible control. Display filters hide rows. Exclude recomputes. Neither requests new records.

Motion is a short underline when the observed count changes, and the cutoff mark moves with the corrected instant. `prefers-reduced-motion` removes transitions.

## States

The public product opens on a live investigation. It does not offer a demo mode. The fictional fixture is an internal test and a development-only `?verify=engine` hook.

The signature drawing is a step chart of distinct qualifying traders against publication time. The ochre rule is the cutoff. A dashed line is the requested count. The chart reads the scorer’s accumulation list. It is not a price chart.

## Responsive checks

Verified without horizontal overflow at 1440×900, 1280×800, 768×1024, 390×844, and 360×740. Controls are at least 44px tall.
