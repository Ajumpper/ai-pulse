# AIfuturenama design

A modern media site on a light background: clean sans-serif headlines, image-led story layouts, card grids, one red
accent. The structure follows forwardfuture.ai (hero that sells the newsletter, lead story plus side list, card
sections per format, a closing subscribe band). The colours, type, logo and copy are our own.

**Never:** dark mode by default, gradients, glassmorphism, glowing orbs, stock 3D art, emoji as icons, invented
numbers, logos or testimonials.

## Where things live

| What | File |
| --- | --- |
| Design tokens (the only place for raw colours, fonts, sizes) | `src/styles/tokens.css` |
| Resets and element defaults | `src/styles/base.css` |
| Utility classes | `src/styles/utilities.css` |
| Component styles | `src/styles/components.css` |
| Site copy, cities, opportunity types, links, social proof slot | `src/lib/site.ts` |
| Posts to daily issues, story parsing | `src/lib/issues.ts` |
| Client behaviour (city, filters, deadline badges, subscribe) | `src/scripts/site.js` |
| Font files (woff2 for the site, ttf for share images) | `public/fonts/`, `src/assets/og-fonts/` |

Rule: components use tokens. If you need a value that is not a token, add a token first.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#FAFAF8` | Page background |
| `--surface` | `#FFFFFF` | Cards, inputs, panels |
| `--fill` | `#EEEDE8` | Empty image slots, tinted section band, "Why it matters" box |
| `--fill-mark` | `#D6D5CD` | Decorative numeral inside an empty image slot (not text) |
| `--ink` | `#111110` | Text, top bar, closing subscribe band |
| `--muted` | `#5E5D57` | Meta text, ledes |
| `--line` | `#E3E2DC` | Borders and dividers |
| `--accent` | `#C2281B` | The one accent: buttons, kickers, active nav, NEW badges |
| `--accent-deep` | `#9C1E13` | Button hover |
| `--on-dark`, `--on-dark-muted` | `#FAFAF8`, `#B9B8B1` | Text on `--ink` |
| `--accent-on-dark` | `#FF8F80` | Accent-coloured text on `--ink` (kickers, errors) |
| `--fx-dot`, `--fx-hot` | `#A9A8A0`, `#FF6A57` | Hero particles, and particles near the pointer |

All text pairs meet WCAG AA. `.band-dark` re-maps `--muted` and `--error` so components work on the dark band
without changes. Do not add a second accent.

## Type

| Token | Face | Use |
| --- | --- | --- |
| `--font-sans` | IBM Plex Sans 400/400i/600/700 | Headlines (700, tight tracking) and all reading text |
| `--font-mono` | IBM Plex Mono 400/500 | Small caps labels only: `.meta` and `.kicker` |

Fonts are self-hosted with `font-display: swap`. `Base.astro` declares metric-matched local fallbacks so the swap
does not shift layout. Sizes run `--text-xs` to `--text-3xl`. Body is `--text-base` (17px) at line-height 1.6.

## Layout

- Mobile first, one column.
- From 64rem: 12-column `.grid` inside `.wrap` (76rem max). Use `.col-4`, `.col-5`, `.col-7`, `.col-8`, `.col-12`.
- Reading pages (issue, archive, about) stay single-column at `--measure` (42rem).
- Corners use `--radius` (6px). Pills (badges, filter chips) are fully rounded. No shadows.
- Tested at 360, 768 and 1280 px.

## Utilities

`.wrap` `.measure` `.measure-center` `.grid` `.col-*` `.stack` `.stack-lg` `.section` `.center`
`.title-hero` `.title-page` `.lede` `.meta` `.kicker` `.muted` `.visually-hidden`

## Patterns

- **Top bar.** Dark strip with the city selector and a link to the board. Keeps opportunities visible on every page.
- **Header.** Logo, four links, red Subscribe button. Sticky from 48rem.
- **Logo.** `Logo.astro`: a red tile holding an "A" drawn as three linked nodes, then the wordmark with "AI" in
  bold. The same mark is the favicon and sits on share images. Do not recolour or redraw it per page.
- **Hero.** `Hero.astro`, on a dark band: kicker, promise, lede, subscribe form, trust line, then the social proof
  slot. Behind the copy a canvas of drifting particles and binary glyphs links up and reacts to the pointer
  (`src/scripts/hero-fx.js`). It is decorative: masked to stay faint behind the text, ignores clicks, pauses off
  screen, and draws a single still frame under `prefers-reduced-motion`.
- **Section head.** `.section-head`: title on the left, optional `.meta` line under it, `.link-more` on the right.
- **Kicker + headline.** A red mono `.kicker` (number and source, or type) sits above every headline.
- **Lead story + side list.** `StoryItem variant="lead"` in 7 columns, `variant="row"` items in 5.
- **Image slot.** `Cover.astro`. Shows the image when there is one; otherwise a plain `--fill` block with a quiet
  number. Never use stock or invented images to fill a slot.
- **Opportunity card.** `OpportunityCard.astro`: type kicker, city, title, organisation, summary, then deadline,
  a "Closes in N days" badge and the source link.
- **Badges.** `.badge` (red, for NEW), `.badge--quiet` (deadline countdown), `.badge--outline` (SAMPLE, DRAFT).
- **Dark band.** `.band-dark` is used for the hero and the closing subscribe block only.
- **Motion.** Two things move: the hero canvas and the subscribe success message rising in. Both stop under
  `prefers-reduced-motion`. Nothing else animates.

## Components

`Logo` `Hero` `Header` `Footer` `CitySelector` `SubscribeForm` `SubscribeBlock` `Proof` `Cover` `StoryItem` `OpportunityCard`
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
  `deadline`, `url`, `summary`, `postedDate`, `featured`, plus `sample` (shows a SAMPLE badge).
- **Media**: one JSON file each in `src/content/media/`. Fields: `title`, `type` (`video`, `live`, `podcast`),
  `url`, `date`, `thumbnail` (optional).

### Images

Image slots fill from, in order: a story's `image` in frontmatter, or a markdown image line
(`![alt text](https://...)`) on its own paragraph inside that story's `##` section. The issue cover uses the post's
`image`, otherwise the first story image. Landscape 16:9, at least 1280 px wide.

### Optional post frontmatter the portal already reads

The pipeline does not write these yet. When it does, the site uses them instead of parsing the markdown body.

```yaml
issue: 41                 # issue number (otherwise counted from the first date)
city: Mumbai              # dateline city (otherwise SITE.filedFrom)
summary: "One paragraph"  # issue intro
image: "https://..."      # issue cover
stories:
  - headline: "..."
    summary: "..."
    why: "One sentence on why it matters"
    image: "https://..."
    source: { name: "Reuters", url: "https://..." }
```

## Adding a page

1. Wrap it in `layouts/Base.astro` and pass `title` and `description`.
2. Open with a `.kicker` and a `.title-page` heading; start each section with `.section-head`.
3. Use existing components and utilities. No new colours, no new fonts, no inline hex values.
4. Check it at 360, 768 and 1280 px, with the keyboard, and run `npm run build`.
