# AIfuturenama design: "The Daily Dispatch"

A field log or wire-service dispatch, printed on paper. Confident, dense, human.
Text first. Images are optional and never required.

**Never:** dark mode by default, neon, gradients, glassmorphism, glowing orbs, stock 3D art, emoji as icons,
rounded "app" cards, drop shadows.

## Where things live

| What | File |
| --- | --- |
| Design tokens (the only place for raw colours, fonts, sizes) | `src/styles/tokens.css` |
| Resets and element defaults | `src/styles/base.css` |
| Utility classes | `src/styles/utilities.css` |
| Component styles | `src/styles/components.css` |
| Site copy, cities, opportunity types, links, social proof slot | `src/lib/site.ts` |
| Posts to daily issues, story parsing | `src/lib/issues.ts` |
| Client behaviour (city, filters, stamps, subscribe) | `src/scripts/site.js` |
| Font files (woff2 for the site, ttf for share images) | `public/fonts/`, `src/assets/og-fonts/` |

Rule: components use tokens. If you need a value that is not a token, add a token first.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F1ECDD` | Page background |
| `--paper-deep` | `#E8E1CE` | Inset panels: form panels, ticket stubs, subscribe band |
| `--ink` | `#1C1B17` | Text, heavy rules, selected chips |
| `--olive` | `#55603A` | Secondary: story numerals, tags, "Why it matters", link hover |
| `--stamp` | `#B3261E` | The one accent: stamps, subscribe button, NEW marks, errors |
| `--muted` | `#625D50` | Meta text. Darkened from the brief's `#6F6A5C` to clear AA on both papers |
| `--line` | `#CFC8B4` | Hairlines only. Never for text |

All text pairs meet WCAG AA (4.5:1) on `--paper` and `--paper-deep`. `--stamp` is the only accent: do not add a second.

## Type

| Token | Face | Use |
| --- | --- | --- |
| `--font-display` | Staatliches | Wordmark, section titles, page titles, numerals, stamps, buttons |
| `--font-mono` | IBM Plex Mono 400/500 | Datelines, labels, tags, meta, form input |
| `--font-body` | IBM Plex Sans 400/400i/600 | Everything you read |

Fonts are self-hosted with `font-display: swap`. `Base.astro` declares metric-matched local fallbacks
(`Staatliches Fallback`, `Plex Sans Fallback`, `Plex Mono Fallback`) so the swap does not shift layout.
Sizes: `--text-xs` to `--text-3xl`. Body is `--text-base` (17px) at line-height 1.6.

## Layout

- Mobile first. One column at `--measure` (38rem).
- From 64rem: 12-column `.grid` inside `.wrap` (76rem max). Use `.col-4` to `.col-8`, `.col-12`.
- Reading pages (issue, archive, about, newsletter) stay single-column at `--measure` on every screen.
- Tested at 360, 768 and 1280 px.

## Utilities

`.wrap` `.measure` `.measure-center` `.grid` `.col-*` `.stack` `.stack-lg` `.section`
`.display` `.mono` `.label` `.muted` `.olive` `.lede`
`.rule-top` `.rule-ink-top` `.rule-heavy-top` `.visually-hidden`

## Devices

- **Rules.** `--rule` hairline between items, `--rule-ink` to close a block, `--rule-heavy` (3px) to open a section.
  Every section starts with `.section-head`.
- **Dateline.** `CITY / DAY DD MON YYYY / ISSUE NNN` in mono caps. Built by `dateline()` in `src/lib/dates.ts`.
  It appears in the masthead and at the top of every issue.
- **Numbered stories.** `StoryItem.astro`, numerals 01 to 05 in Staatliches olive.
- **Stamp.** `.stamp`: red double border, rotated `--stamp-tilt` (-4deg). Use for dates and short badges only
  (TODAY, LATEST, NEW, CLOSES IN 3 DAYS). `.stamp--ink` for neutral notices, `.stamp--sample` (dashed, muted)
  for sample or draft content. At most two stamps per card.
- **Ticket.** `OpportunityTicket.astro`: square card, dashed tear line, punched notches, stub on `--paper-deep`
  holding the deadline and the source link.
- **Motion.** One animation only: `.stamp--press` on subscribe success. `prefers-reduced-motion` switches it off.

## Components

`Masthead` `Footer` `CitySelector` `SubscribeForm` `SubscribeBlock` `Proof` `StoryItem` `OpportunityTicket`
`IssueList` `MediaStrip`, all in `src/components/`.

- **SubscribeForm** is the only form. It reads `PUBLIC_SUBSCRIBE_ACTION`. When that is empty it runs in demo mode:
  nothing is sent, and the success message says so.
- **Proof** renders nothing until `SITE.readerCount` or `SITE.proofLine` is set. Real figures only.
- **MediaStrip** renders nothing while `src/content/media/` is empty.
- **CitySelector** stores the choice in `localStorage` (`afn-city`), defaults to Mumbai, and never asks for location.

## Content model

- **Issues** are built from the existing `posts` collection: all posts on one IST date form one issue. The first
  five stories are numbered; the rest appear under "Also today".
- **Opportunities**: one JSON file each in `src/content/opportunities/`. Fields: `title`, `org`, `city`, `type`,
  `deadline`, `url`, `summary`, `postedDate`, `featured`, plus `sample` (shows a SAMPLE stamp).
- **Media**: one JSON file each in `src/content/media/`. Fields: `title`, `type` (`video`, `live`, `podcast`),
  `url`, `date`, `thumbnail` (optional).

### Optional post frontmatter the portal already reads

The pipeline does not write these yet. When it does, the site uses them instead of parsing the markdown body.

```yaml
issue: 41                 # issue number (otherwise counted from the first date)
city: Mumbai              # dateline city (otherwise SITE.filedFrom)
summary: "One paragraph"  # issue intro
stories:
  - headline: "..."
    summary: "..."
    why: "One sentence on why it matters"
    source: { name: "Reuters", url: "https://..." }
```

## Adding a page

1. Wrap it in `layouts/Base.astro` and pass `title` and `description`.
2. Start each section with `.section-head`.
3. Use existing components and utilities. No new colours, no new fonts, no inline hex values.
4. Check it at 360, 768 and 1280 px, with the keyboard, and run `npm run build`.
