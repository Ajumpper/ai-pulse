# AI FUTURENAMA design notes

The front end of the portal: a daily AI briefing, an opportunities board and
an AI films showcase. The main goal of every page is to get the visitor to
subscribe.

Astro, plain CSS, a small amount of vanilla JS. No UI framework, no Tailwind,
no component library, no client framework. Ask before adding a dependency.

## Brand

- The name is written **AI FUTURENAMA**.
- Logo files live in `public/brand/`:
  - `AIFUTURENAMA-logo-on-light.svg` on light surfaces
  - `AIFUTURENAMA-logo-on-dark.svg` on dark surfaces
  - `AIFUTURENAMA-icon.svg` for the favicon and app icons
- Never recreate, recolour or stretch the logo. Use it through
  `src/components/Brand.astro`, which sets only its height (`--logo-h`).
- Clear space around the logo equals the capsule's height. `.logo` applies it
  as padding, so do not put anything inside that padding.
- The favicon and app icons are generated from the icon file at build time
  (`src/pages/icons/[name].png.ts`). Share images composite the logo file as
  is (`src/pages/og/[date].png.ts`).

## Tokens

All tokens are in `src/styles/tokens.css`. Do not write raw colours, font
names or spacing values in components.

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#FFFFFF` | Page background |
| `--ink` | `#14161D` | Headings, primary buttons |
| `--text-2` | `#3D4150` | Body text |
| `--muted` | `#5B6070` | Labels, secondary text |
| `--line` | `#E6E7EC` | Hairline borders |
| `--surface` | `#F6F6F9` | Quiet bands, image slots |
| `--dark` | `#0B0B0F` | Dark bands (hero, AI Movies) |
| `--dark-surface` | `#14141B` | Cards inside dark bands |
| `--accent-text` | `#B0126F` | Kickers and small accents on light |
| `--accent-text-on-dark` | `#FF8AD1` | The same accents inside dark bands |
| `--brand-gradient` | `linear-gradient(90deg, #7C2CF5, #D61FB0 40%, #FF5E5E 70%, #FF9418)` | See "Gradient" |

`--accent-text` does not pass AA on the dark surfaces, so `.band-dark` remaps
it to `--accent-text-on-dark`. That token is an addition to the brand spec.

Spacing is `--s1` to `--s8`. Radius is `--radius` (16px) for cards,
`--radius-sm` for small media, `--pill` for buttons, inputs, tags and chips.

### Gradient

Use the gradient sparingly: the logo, the small switch inside the primary
button, and thin accent bars (`.bar`, the top of the hero card, the active nav
link). Never put text on the gradient outside the logo.

## Type

- Headings and labels: Montserrat 600 and 700.
- Body: Inter 400 to 600.
- Both are self-hosted in `public/fonts/` and loaded with `font-display: swap`
  and metric-matched fallbacks (declared in `src/layouts/Base.astro`) so the
  swap does not shift the layout.
- Labels (`.meta`, `.kicker`) are small caps-style uppercase in Montserrat.

## Components

Styles are in `src/styles/components.css`, utilities in
`src/styles/utilities.css`.

- **Buttons**: `.btn` is `--ink` with white text, fully rounded. `.btn--ghost`
  is the outline version. Inside `.band-dark` both flip to white.
- **Switch**: `.switch` is the small gradient toggle from the logo. The
  subscribe button reads "Switch me on"; on success the knob slides to "on"
  (`.is-on` on the button), then the confirmation appears with `.switch--on`.
- **Cards**: `.card` has a 16px radius and a hairline border. No shadows, no
  stamps, no ticket shapes, no datelines.
- **Tags**: `.tag` for location and tools, `.tag--new`, `.tag--soon`,
  `.tag--sample` (dashed, marks placeholder data).
- **Bands**: `.band-surface` (quiet grey) and `.band-dark` (remaps the colour
  tokens, so components work unchanged inside it).
- **Hero**: `Hero.astro`, a dark band with the subscribe form beside the
  latest five stories. A decorative canvas of particles
  (`src/scripts/hero-fx.js`) sits behind it: hidden from assistive tech, masked
  to stay faint behind the copy, paused off screen, and still under
  `prefers-reduced-motion`. The stories sit on an opaque card.
- **Filters**: `TypeFilter.astro` renders radio chips. Any wrapper with
  `data-filter` and items with `data-tags="A|B"` is filtered by
  `initFilter` in `src/scripts/site.js`. A `?type=` (or `data-param`) query
  pre-selects a chip, e.g. `/opportunities/?type=Filmmaking`.
- **Film player**: `FilmPlayer.astro` shows the YouTube thumbnail and loads the
  iframe only on click, from `youtube-nocookie.com`.

## Pages

| Path | Notes |
| --- | --- |
| `/` | Header, hero (form beside today's five stories), Opportunities, AI Movies, second subscribe block, footer |
| `/newsletter/` | Single purpose. No nav, no footer links, no links in the story preview |
| `/issues/[date]/` | One column, simple markup: the model for the email |
| `/issues/` | Archive by month |
| `/opportunities/` | Filter by type only: All, Jobs, Freelance, Grants, Hackathons, Filmmaking, Events |
| `/movies/` | Featured film, all shorts newest first, filter by genre or tool |
| `/movies/submit/` | Submit your film form |
| `/learn/` | All free courses |
| `/learn/[course]/` | Course overview and lesson list |
| `/learn/[course]/[lesson]/` | One lesson: optional video, text, "Mark as done", next lesson |
| `/about/`, `404` | |

There is no city selector. The only thing stored in the browser is course
progress (see "Courses").

## Courses

Everything in Learn is free: no sign-up, no payment, no gated lessons. Do not
add prices, paywalls or "premium" labels.

- A course is one JSON file in `src/content/courses/`. Its file name is its
  URL: `ai-filmmaking.json` becomes `/learn/ai-filmmaking/`.

  ```json
  { "title": "", "summary": "", "topic": "Filmmaking",
    "level": "Beginner | Intermediate | Advanced", "order": 1, "sample": false }
  ```

- Its lessons are markdown files in `src/content/lessons/<course>/`, e.g.
  `src/content/lessons/ai-filmmaking/01-from-idea-to-shot-list.md`:

  ```md
  ---
  title: "From idea to shot list"
  order: 1
  minutes: 10
  summary: "One line shown in the lesson list."
  youtubeId: "11 characters, optional"
  videoCreator: "Required when the video is someone else's"
  videoCreatorUrl: "https://youtube.com/@…"
  ---
  Lesson text in markdown.
  ```

- Videos use the same click-to-load player as AI Movies
  (`VideoPlayer.astro`). Credit the creator with a link to their channel;
  never download or re-host a video.
- **Progress**: "Mark as done" saves lesson ids under the `aif-lessons-done`
  key in `localStorage` (`initProgress` in `src/scripts/site.js`). It stays on
  that device, nothing is sent anywhere, and there are no accounts. The pages
  say so.

## Subscribe and submit forms

- `SubscribeForm.astro` is the only subscribe form. `/movies/submit/` uses the
  same endpoint with `source=submit-film`.
- Set `PUBLIC_SUBSCRIBE_ACTION` in `.env` to the email platform's form
  endpoint. Fields sent: `email`, `source`, and `interest` from an empty filter
  state; the film form sends `name`, `email`, `youtube`, `tools`, `source`.
- **Demo mode**: while `PUBLIC_SUBSCRIBE_ACTION` is empty, forms post nowhere
  and show the success state with a visible "Demo mode" note.
- Social proof (`Proof.astro`) stays hidden until `SITE.readerCount` or
  `SITE.proofLine` hold real figures. Never invent numbers, logos or
  testimonials.

## Content

### posts (written by the pipeline, format unchanged)

All posts on one IST date form one issue. Stories are parsed from the markdown
body. Optional frontmatter the portal reads when present: `issue`, `summary`,
`image`, `stories[] { headline, summary, why, image, source { name, url } }`.

### opportunities (`src/content/opportunities/*.json`)

```json
{
  "title": "", "org": "",
  "type": "Job | Freelance | Grant | Hackathon | Filmmaking | Event",
  "location": "optional free text: Remote, Worldwide, Online or a place",
  "deadline": "YYYY-MM-DD", "url": "https://…", "summary": "",
  "postedDate": "YYYY-MM-DD", "featured": false, "sample": false
}
```

### films (`src/content/films/*.json`)

```json
{
  "title": "", "creator": "", "creatorUrl": "https://youtube.com/@…",
  "youtubeId": "11 characters", "runtime": "6:12",
  "tools": [""], "genre": "optional", "summary": "",
  "addedDate": "YYYY-MM-DD", "featured": false, "sample": false
}
```

Rules for films: always credit the creator with a link to their channel.
Never download, re-host or re-upload a video; embed by ID only.

Entries with `"sample": true` are placeholders. They carry a Sample tag, and
sample films show a placeholder instead of a player. Delete them when real
data arrives.

## Sample content and publishing

Sample entries and draft notes show in `npm run dev` only. Public builds leave
them out (`src/lib/samples.ts`), and links to a section with no real content
disappear (`src/lib/sections.ts`). A section comes back as soon as it has one
entry without `"sample": true`. For a demo, deploy with
`vercel deploy --prod --build-env PUBLIC_SHOW_SAMPLES=true`: samples show with
their tags, draft notes stay hidden and search engines are told not to index it.
A plain `vercel deploy --prod` hides the samples again.

## Accessibility and performance

- Semantic HTML, one `h1` per page, a skip link, visible focus rings.
- AA contrast for text on both light and dark surfaces.
- Forms validate on submit with inline errors (`role="alert"`,
  `aria-invalid`), and focus moves to the first error or the confirmation.
- No render-blocking scripts: one deferred module, plus the hero canvas.
- Pages stay under 100 KB excluding fonts.
- Test at 360, 768 and 1280 wide.
