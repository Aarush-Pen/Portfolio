# Design spec

Source of truth for how the site looks and moves. docs/BRIEF.md says what to build; this file
says how. Every value marked "measured" was read from the live reference with `getComputedStyle`,
`document.getAnimations()` or rAF sampling on 2026-10-01. Values marked "derived" are mine, with
the reason given.

Captures live in `reference/<site>/` (git-ignored, never committed):

| Site | Folder | Full page | States |
|---|---|---|---|
| 1 prasoon-mahawar.dev (base) | `reference/prasoon-mahawar/` | 1440/768/390.png | buttons, nav, socials, chips, cert row, career node, GitHub cell tooltip, focus |
| 2 andrijaweb.vercel.app (tech stack) | `reference/andrijaweb/` | 1440/768/390.png | tech card rest/hover |
| 3 thegr8binil.me (color, motion) | `reference/thegr8binil/` | 1440/768/390.png | nav, contact, CTA sweep, social dock, case/project rows, load-more, footer link, mobile menu, focus 0-5 |

Capture notes:
- Engine: Chromium (Playwright MCP + Google Chrome). The brief asked for WebKit; the MCP's
  default channel is Chrome and the cached WebKit build didn't match the MCP version, so we
  switched. Re-check Safari during the M11 QA loop.
- Site 1 scrolls inside an inner `overflow-y: scroll` div wrapped in `position: fixed`
  ancestors. Full-page captures un-fix those ancestors in the local session only.
- Site 3 mounts sections lazily and its scroll reveals reset when they leave the viewport, so a
  normal full-page shot is blank below the hero. Its captures are stitched from 900 px viewport
  tiles with fixed chrome hidden after the first tile.

---

## 1. Section inventory

### Site 1: prasoon-mahawar.dev (base: layout, order, spacing, type, GitHub)
Measured order (1440): header 0-64, hero 64-640, socials 640-732, Career 748-1180, Skills
1180-1406, **Projects 1446-2205 (~1.6 screens down)**, GitHub 2205-2491, Streams, Certifications,
footer + wordmark 3909-4250.

| Section | What it is | Verdict | Why |
|---|---|---|---|
| Header | Right-aligned text link + two icon toggles (settings, sound), 64 px tall | ADAPT | Keep 64 px height and column alignment; replace contents with section anchors + Resume button |
| Hero banner illustration | Full-width illustration above the name | DROP | Their artwork; no content value |
| Hero text | Name (h2), role line, two small buttons ("hire", "email") | ADAPT | Keep density and order; buttons become Resume + the copy-email pill; add status line and one-liner |
| "Fun side" prompt | Link to an immersive alt portfolio | DROP | Brief: ignore |
| Social row | 5 icon+label links | ADAPT | Keep GitHub, LinkedIn, Email only |
| Career timeline | Nodes over a mountain illustration, dashed rules; overflows at 390 | ADAPT | Keep timeline idea and dashed rule; vertical list, no illustration, no overflow |
| "Need a copy? Resume" | Resume link in the Career header row | DROP | Redundant: the sticky header and the hero already link the resume (Aarush, M5) |
| Skills chips | Wrapped chips with logos | DROP | Replaced by site 2's tech grid |
| Projects carousel | One slide visible of 5, arrows, dots, "show all" | ADAPT | Static grid of 4 cards: a carousel hides 80% of projects and needs JS |
| GitHub contributions | Last-year calendar, total, legend, tooltips | KEEP | Rebuilt at build time with my data (section 5) |
| Streams (YouTube) | Video thumbnails + timeline graphic | DROP | Brief: ignore |
| Certifications | List rows with icons, "+5 more" | DROP | No content for it; not in the brief |
| Footer | Illustration, socials, CTA button | ADAPT | Becomes Contact section + slim footer |
| Giant name wordmark | Name at 180 px, cropped at page bottom | ADAPT | Both site 1 and site 3 end this way; keep as a decorative signature in Manrope (no Clash Display) |

### Site 2: andrijaweb.vercel.app (tech stack section only)
| Section | Verdict | Why |
|---|---|---|
| Floating pill nav, hero, avatar stack | DROP | Brief: ignore everything except the tech grid |
| Tech grid ("current technologies") | ADAPT | Static, no marquee. M6 first built site 2's cards (logo tile, name, descriptor); after the preview Aarush switched to compact full-color chips with no descriptor (4.5) |
| Portfolio cards, testimonials, contact CTA, footer | DROP | Brief: ignore |

### Site 3: thegr8binil.me (palette + micro-interactions only)
| Section | Verdict | Why |
|---|---|---|
| Fixed blurred header (bg 80% + 12 px blur) | ADAPT | Sticky header uses this treatment; layout stays site 1 |
| 3 px gradient scroll-progress bar | ADAPT, then removed (Wide layout) | CSS-only scroll timeline, no spring; Aarush dropped it for the scroll redesign (4.0) |
| Hero interactive cell grid (~600 hover cells) | ADAPT | Static CSS grid background only: hundreds of DOM nodes and hover handlers for decoration |
| Animated fake cursors with labels (infinite) | DROP | Infinite motion pulls focus; no pause control (WCAG 2.2.2) |
| Multicolor gradient headline | ADAPT | Palette yes; at most one accent-colored word |
| Status pill with ping dot (infinite) | ADAPT | Status dot kept, ping removed |
| Social "dock" magnification | DROP | Per-mousemove JS, neighbors shift, no touch equivalent |
| Rounded CTA: circle fill sweep + magnetic pull | ADAPT | Sweep in CSS; magnetic pull dropped |
| Case-study / project rows: slide + recolor on hover | ADAPT | Recolor kept; 48 px slide shrunk for cards |
| "What I do" cards, experience rows, case studies | DROP | Their layout and copy; brief says ignore layout |
| Tech logo marquee (`scroll` keyframe, 40 s loop) | DROP | Brief: no marquee |
| Footer link columns + giant wordmark | ADAPT | Wordmark idea merged with site 1's |
| Lenis smooth scroll (`html.lenis`) | ADAPT | Dropped in M1 (hijacks native scrolling; JS on every frame). Since Eased wheel scrolling it eases the wheel only, and runs only during a glide (8.53) |
| Full-screen mobile menu, numbered links | ADAPT | Kept with `<dialog>`, shorter stagger |

---

## 2. Design tokens

Tokens live only in `src/styles/tokens.css` and the Tailwind theme. No raw hex in components.

### 2.1 Color (dark theme)
Site 3 is dark only (no light variables, no `prefers-color-scheme` rule), and so was this site until the Light mode
milestone. The values here are the dark theme's; the light theme's are in 8.58. Any new color needs a value in both.
M9a reorganized the accents (section 8.3 is the full palette); the rows below are kept current. Fuller page (Aarush) changed the
section colors: on black, pink and aqua were neon and much louder than violet and blue (8.59). Its contrast numbers are in 8.59;
2.2, 8.7 and the "measured" sections record the colors of their own milestone.

| Token | Value | Source | Use |
|---|---|---|---|
| `--color-bg` | `#000000` | M9c (site 3's `#0e100f` before) | Page |
| `--color-surface` | `#191917` | site 3 `--bgcard` | Cards |
| `--color-surface-hover` | `#22221f` | derived (site 2 hover lifts bg ~+12/channel) | Card hover |
| `--color-border` | `#323228` | site 3 `--bline` | Dividers, card borders (decorative) |
| `--color-border-strong` | `#6b6b5a` | derived; ≥3:1 for UI boundaries | Outline buttons, card hover border, timeline rule |
| `--color-text` | `#ffffe3` | site 3 `--primarytext` | Headings, body |
| `--color-text-muted` | `#d2d2c8` | site 3 `--sectext` `#d1d1d1`, warmed (color system): OKLCH .861/.014/107, `#d1d1d1`'s lightness at `--color-text`'s hue | Lead, descriptions |
| `--color-text-subtle` | `#9a9a8b` | derived; replaces site 3 `--placeholder #454533` (fails) | Dates, meta, chips, project metric text |
| `--color-accent` | `#a884ff` | Fuller page (`#a374ff`), site 3 `--accentv` | Eyebrows, active nav/menu item, project title hover, focus ring, GitHub levels |
| `--color-accent-2` | `#52a9fe` | Fuller page (`#18a0fb`), site 3 `--accentb` | Supporting accent (M9a, 8.3) |
| `--color-accent-3` | `#35dcab` | Fuller page (`#17f1d1`), site 3 `--accentc` | Supporting accent (M9a, 8.3) |
| `--color-accent-4` | `#f35fc0` | Fuller page (`#ee46d3`), site 3 `--accentp` | Supporting accent (M9a, 8.3) |
| `--color-accent-5` | `#fda43a` | Fuller page (the amber project preset `#f9ad26` until then) | Contact's section color (eyebrow), so each section owns one (8.4) |
| `--color-link-hover` | `var(--color-accent-2)` | site 3 `--accentb` | Nav/text/footer link hover (site 3 `hover:text-accentb`) |
| `--color-cta` | `var(--color-accent-2)` | site 3 CTA circle fill | Primary button hover fill |
| `--color-on-cta` | `#0e100f` | derived (see fail below) | Text on CTA/accent fills |
| ~~`--color-metric`~~ | ~~`#ffd074`~~ | site 3 `--accenty` | Removed (color system). Was the project metrics' text and icons (M10a; the impact number until then; `highlight-yellow` before M9a). Metric text is now `text-subtle` (card text tiers, 8.4), the icon the card's accent |
| `--color-status` | `#0ae448` | site 3 `--bgreen` | Read through `--color-live` (the users metric's dot); the hero's status dot until polish 1, /styleguide's pass labels until M11 |
| `--color-live` | `var(--color-status)` | M10a | The users metric's dot on project cards (4.4, 8.23) |
| `--color-github` | `#2da44e` | GitHub green (M9) | FillLink icon fill and GitHub label hover (SocialLink, project cards) |
| `--color-demo` | `#8cc3fc` | derived (M9b, 8.15): OKLCH .80/.10/250 | Live demo icon fill and label hover on project cards |
| `--color-project-*` | 18 presets: violet `= accent`, blue `= accent-2`, aqua `= accent-3`, pink `= accent-4`, orange `#ff8709`, rose `#fe626c`, and 12 more (8.37) | M9b, 8.15 (orange is site 3 `--borange`); polish 2g | A project card's accent (glare, ring, tags) and title shimmer |
| `--color-linkedin` | `#0a66c2` | LinkedIn blue (M9) | SocialLink icon fill and LinkedIn label underline |
| `--color-uva-blue-light` | `#6c7eb1` | Jefferson Blue `#232d4b` (1.41:1 on bg, disappears) lightened in OKLCH, M9a; was UVA Cyan `#009fdf` | Education tile ring on hover or focus inside (color system; always on before), blue end |
| `--color-uva-orange` | `#e57200` | UVA Rotunda Orange | Education tile ring on hover or focus inside, orange part |
| `--color-logo-light` | `#ffffff` | derived (M5a) | White plate behind experience logos with transparency and behind tech logos too dark for their chip; light backdrop on /preview/logos |

Also measured on site 3 and not used: `--bblue #00bad5`, `--bviolet #9d95ff`, `--bpink #fec5fb`,
`--borange #ff8709`, `--green #37c713`, `--accentl #ffffe3` (same as text).

### 2.2 Contrast (WCAG 2.2 AA)
Computed with a dependency-free script (relative luminance, WCAG formula). Text needs 4.5:1; UI
boundaries and focus indicators need 3:1.

| Pair | Ratio | Result |
|---|---|---|
| text `#ffffe3` on bg / surface / surface-hover | 18.79 / 17.33 / 15.70 | PASS |
| muted `#d2d2c8` on bg (black) / surface / surface-hover | 13.79 / 11.56 / 10.48 | PASS (`#d1d1d1` before the color system: 13.75 / 11.53 / 10.44) |
| subtle `#9a9a8b` on bg / surface / surface-hover | 6.70 / 6.18 / 5.60 | PASS |
| accent `#a374ff` on bg / surface / surface-hover | 5.91 / 5.45 / 4.94 | PASS |
| link-hover `#18a0fb` on bg / surface | 6.78 / 6.25 | PASS |
| cyan / yellow / pink / green on bg | 13.22 / 13.21 / 5.87 / 11.10 | PASS (yellow unused since the color system) |
| accent-5 (amber) `#f9ad26` on bg (black) / surface / lowest lit pixel (Contact eyebrow, color system) | 11.03 / 9.25 / 7.85 | PASS |
| live `#0ae448` on a card at rest (`#171715`) / surface-hover (the users dot, M10a) | 10.43 / 9.27 | PASS 3:1 (non-text; the text beside it carries the meaning) |
| uva-blue-light / uva-orange vs bg (decorative border) | 4.78 / 6.13 (on black 5.26 / 6.74) | PASS (3:1 not required; hover only since the color system, the resting edge is `border-card`, decorative) |
| every color over the M9a background at its brightest | see 8.7 | PASS (text 4.5:1, UI 3:1) |
| logo ring `border #323228` vs logo-light / surface (decorative) | 12.94 / 1.36 | Edge for white plates; logos are decorative |
| on-cta `#0e100f` on cta `#18a0fb` | 6.78 | PASS |
| on-cta `#0e100f` on accent `#a374ff` | 5.91 | PASS |
| bg `#0e100f` on text-colored fill `#ffffe3` (primary button) | 18.79 | PASS |
| focus ring accent vs bg / surface (non-text) | 5.91 / 5.45 | PASS |
| github `#2da44e` on bg (icon fill, label text) | 5.94 | PASS (4.5:1 as text, so GitHub labels turn green) |
| linkedin `#0a66c2` on bg (icon fill, underline) | 3.36 | PASS 3:1 (non-text); under 4.5:1, so LinkedIn labels get an underline, not the color |
| lighter variants `#3fb950` / `#70b5f9` on bg | 7.52 / 8.79 | Not needed: every SocialLink sits on `bg`, where both base colors clear 3:1 |
| border-strong `#6b6b5a` vs bg / surface (non-text) | 3.52 / 3.25 | PASS |
| **Adjusted:** site 3 CTA text `#ffffe3` on `#18a0fb` | 2.77 | FAIL → use `#0e100f` (6.78) |
| **Adjusted:** site 3 placeholder `#454533` on bg | 1.96 | FAIL → `--color-text-subtle #9a9a8b` (6.70) |
| **Adjusted:** `#ffffe3` on violet fill | 3.18 | FAIL → never put light text on accent fills |
| **Adjusted:** candidate border `#5a5a4a` vs bg | 2.72 | FAIL → `#6b6b5a` (3.52) |
| `--color-border #323228` vs bg | 1.48 | Decorative only, never the sole boundary of a control |

Tech logos (M6) keep their own colors (Devicon "original" SVGs), so they aren't tokens and can't be
recolored. They're decorative, but each must still be visible on its `surface` chip: at build time
`src/lib/tech.ts` renders the logo at 64 px with sharp and counts the painted pixels under 1.5:1
against `surface`. When that's more than half the logo, it sits on a white `--color-logo-light`
plate. In the light theme the same count finds logos too pale for its chip, which get a dark `--color-logo-dark` plate (8.58).
Measured on Devicon: visible logos have at most 11% (PostgreSQL's dark outline 11%, Docker 3%,
the rest 0%); dark ones 83% and up (Astro 83%, Next.js 88%, Prisma and Three.js 100%). In the
placeholder set only Astro gets the plate.

GitHub calendar levels (violet; on `bg`, since Fuller page): L0 `#262622` 1.38, L1 `#3d3253` 1.78, L2 `#60498f`
2.84, L3 `#8463c9` 4.60, L4 `#a884ff` 7.40. Low levels sit under 3:1, as on GitHub itself, so the
information is also given as text (total + screen-reader summary, see section 5).

### 2.3 Typography
Site 1 sets the scale (measured). Site 1 declares Inter but never loads it (no `@font-face`),
so on a Mac it renders as system-ui. We self-host Inter so it looks the same everywhere.

| Token | <640 | ≥768 | Family / weight | Site 1 measured | Use |
|---|---|---|---|---|---|
| `display` | 80/80 | 180/180 | Manrope 800 | Clash Display Bold 70/70 → 180/180 | Footer wordmark (aria-hidden); phones 70 → 80 in polish 2l (Aarush) |
| `h1` | 36 → 52 fluid, line 1.05, −0.02em | (same clamp) | Manrope 700 | name 30/36 → 36/40 | Name. Polish rhythm: `clamp()` from 36 px at a 390 px screen to 52 at 1440 (was 30/36 → 36/40). **In the hero from 1024** (Hero layout, Aarush's one exception to the locked sizes): 80 px (5rem), 85.6 (5.35rem) from 1072, line 1, so the name fills its column. Both leave room for a 15 px scrollbar, which media queries count as width. Hero only: the 404 and /projects keep `type-h1` |
| `h2` | 24 → 30 fluid, line 1.2 | (same clamp) | Manrope 700 | section titles 20/28 → 24/32 | Section titles. Polish rhythm: `clamp()` from 24 px at 390 to 30 at 1440 (was 20/28 → 24/32) |
| `h3` | 18/28 | 20/28 | Manrope 700 | project title 16/24 → 24/32; site 2 card name 18/28 | Project, role titles |
| `lead` | 18/28 | 18/28 | Manrope 400 | role line 16/24 → 20/28 | Hero role line (500, `text`) and one-liner (400, `text-muted`); the 404's line. Polish rhythm: 18/28 at every width (was 16/24 → 20/28) |
| `body` | 16/24 | 16/24 | Inter 400 | 16/24 (cert titles) | Paragraphs, bullets |
| `small` | 14/20 | 14/20 | Inter 500 | meta, dates 14/20 | Dates, descriptors, buttons, project metrics |
| `eyebrow` | 14/20 | 14/20 | Inter 400 | Inter 300 14/20 olive | Section kicker above h2 (300 → 400: thin strokes break up on dark bg) |
| `caption` | 12/16 | 12/16 | Inter 500 | org names, chips 12/16 | Tags, legend |
| `menu` | 40/44 | — | Manrope 400 | site 3 menu 48/48 w300 | Mobile menu links (smaller than site 3 so the list fits 390×664; 4 items since M9, 3 since polish 1) |

Letter spacing: normal everywhere (site 1 measured normal, except one decorative line at 1 px), except the name:
`h1` is tracked in 2% (`--type-h1-tracking`, polish rhythm) at its larger size.

Fluid sizes (polish rhythm): `h1` and `h2` are a straight line between their sizes at a 390 px and a 1440 px
screen, held at both ends (`clamp(rem, rem + vw, rem)`, so browser text zoom still scales them). At 768: h1
41.8 px, h2 26.2. `h3` (card and role titles) is unchanged: 18 below 768, 20 from 768.
Measure: body copy max 65ch.
The hero's name size (4.2) is fitted to "Aarush Penmetsa" in Manrope at a 704 px column (672 at 1024). **If the name, the
font or the column ever changes, refit it** (`Hero.astro`).

### 2.4 Fonts
| Font | Where seen | License | Plan |
|---|---|---|---|
| Manrope (variable 200-800) | site 1 headings, name | SIL OFL 1.1, free | **Use.** Self-host latin woff2 in `public/fonts/`, preload, `font-display: block` (Smooth entrances; `optional` since polish 2b2), metric-matched fallback |
| Inter (variable 100-900) | site 1 UI/meta (declared, not loaded) | SIL OFL 1.1, free | **Use.** Self-host latin woff2, preload and `font-display: block` (Smooth entrances; `optional` since polish 2b2) |
| Clash Display | site 1 footer wordmark | **ITF Free Font License: free for commercial use, but closed-source and not redistributable** | **Not used.** Committing its files to a public repo is a gray area. Wordmark uses Manrope 800. Closest OFL alternative if you want that look: Bricolage Grotesque |
| Playwrite | site 1 "fun side" only | SIL OFL 1.1 | Not used (section ignored) |
| Raleway | site 2 | SIL OFL 1.1 | Not used (site 1 owns type) |
| Hanken Grotesk | site 3 | SIL OFL 1.1 | Not used (site 1 owns type) |

No commercial fonts are needed. Font files are downloaded once from the official OFL sources and
committed (OFL allows this). No font npm package, so nothing to ask about.

**The page opens in the real fonts, or not yet** (Smooth entrances, Aarush). Both faces are preloaded and `block`, and an inline
script at the start of `<body>` (`Base.astro`) puts `html.fonts-wait` on until both have loaded: the body is
`visibility: hidden`, so only the page's color shows. It has to be in the body: there the stylesheet is loaded, so the
fonts are known.
- A font that fails to load shows the page right away, in the fallback. One that takes over 3 seconds does too, and the text
  switches when it lands (layout shift 0.0009).
- The hero intro (8.11) waits, and starts once the page has been drawn (`html.intro-wait`, two frames): WebKit's first paint
  takes up to 100 ms, and part of the intro would be over.
- Without JavaScript nothing is hidden.
- `vercel.json` caches the files for a year (`immutable`), so later visits don't ask for them again. **A font file that ever
  changes needs a new file name.**
- Measured (`qa/smooth-entrances/fonts.mjs`, `fonts-pages.mjs`: files delayed by 0, 150, 400, 1200 and 4500 ms and missing, an empty cache each time, three
  engines, 1440 and 390): up to 1200 ms the first visible frame is in Manrope and Inter (Chrome's
  `CSS.getPlatformFontsForNode`), layout shift 0, and the intro plays from its first frame. At 4500 ms the page shows after 3.0-3.2 s.

Before: `swap` (until polish 2b2) wrapped one Experience bullet onto a second line while Inter loaded, so everything below moved
24 px. `optional` stopped that, but skipped a font that missed the first paint by a moment for that whole visit, so some
first visits stayed in Arial until a reload.

### 2.5 Spacing
Site 1 uses the Tailwind 4 px scale (measured frequency: 8 ×107, 4 ×78, 16 ×34, 32 ×19, 12 ×17,
40 ×10, 20 ×8, 24 ×5, 64 ×1). Tokens: `1=4 2=8 3=12 4=16 5=20 6=24 8=32 10=40 14=56 16=64 24=96`
(14 = 56 added in polish 2m, for the phone section gap).
- Section gap `--space-section`: **72 px below 768, 96 from 768** (polish rhythm; 56 / 40 / 64 at <640 /
  640-767 / ≥768 since polish 2m, site 1 measured 32-40 px). It's every section's top padding and the
  footer's top margin, and no section adds space after its last item (the hero lost its 32 / 40 px bottom
  padding), so it is the whole visual gap between every two sections, hero → Experience through Contact →
  footer: the space from the last visible item of one to the first of the next (8.46 has the rule).
  Since Pinned sections (8.52), from 1024 px wide and 640 tall the gap after each section that holds its title
  (Experience to Activity) is `--stage-hold` instead, 30% of the small viewport's height, 192 px at least and 288 at
  most (270 at 900 tall): room for the title to hold. The next section then has no top padding of its own.
- Page edge `--space-edge`: 40 px (<768), 64 (≥768), the section gap's values before polish 2m. The hero's
  top padding, the /projects page's top, the 404's padding and the All projects overlay's bottom use it:
  they're the page's edges, not gaps between sections, so phones didn't move them.
- Landing: a section reached by a nav link or a `#fragment` lands with its eyebrow `--space-edge` under
  the header at every width (40 px below 768, 64 from 768): its `scroll-margin-top` is `--header-height -
  --space-section + --space-edge` (32 px at every width since polish rhythm: 64 − 72 + 40, 64 − 96 + 64).
  On screens at least 640 px tall a section lands with its title exactly where it pins (`--stage-pin`, 8.52): the same
  64 px from 1024, and below that the title's row right under the header (its eyebrow 12 px under it).
- Section header (polish rhythm), the same in every section and on /projects: eyebrow → h2 `--space-eyebrow`
  4 px; h2 → first content `--space-heading` 16 px below 768, 20 from 768 (`mt-eyebrow`, `mt-heading`). Until
  then: eyebrow → h2 0 (4 on phones in Tech stack, Activity, Let's talk), h2 → content 16 (8 in Let's talk;
  24 / 24 / 12 on phones in the dense sections).
  Card internal padding: 16 px (<768), 20 px (≥768). Below 768 a project card's links count part of their 44 px
  touch height as that padding, so the text is as far from the card's edge on every side (Phone layout, 4.4).
  From 1024 (Wide layout) the four `SectionStage` sections (2.6) have their title beside the content, so their
  first item has no h2 → content space (`stage-first`): its top is level with the eyebrow's.
- Card frame `--card-frame` (Wide layout): 3 px, 4 from 640 (4.4).
- Tech stack (polish rhythm): group label → tiles 12 px and group → group 24 px at every width (the phone
  values from 2m; 8 and 16 from 640 until then). Wrapped rows are 12 px apart below 768 (below 640 until Phone
  layout: at 640-767 the tiles' 44 px touch areas overlapped by 2.5 px), 8 from there.
- Button rows, hero and Let's talk (polish rhythm): every two neighboring controls are 24 px apart from visible
  edge to visible edge (a pill's border, a bare link's icon or text), rows too (16 px between rows below 640 since
  Phone layout). Every button is as wide as its text, at every width. Pill → pill a 24 px gap; pill →
  bare link a 12 px gap plus the link's 12 px padding; GitHub → LinkedIn touch (their paddings make 24). Every
  target stays 44 px. One exception: the email pill's box keeps its grown size (3.3), so in Let's talk from 768 (but 1024-1037, where
  the links wrap under it),
  where it leads the row, it is 48 px from Resume at rest with a mouse and 24 once grown (hover, focus, touch).
- Activity (polish rhythm): the calendar's weeks spread across the column (`justify-content: space-between`, the
  column gap 2 px at least: 3.3 for the year in the 704 px beside the section's title, 2.7 at 1024 where that is
  672, 3.7 to 8.6 at 768-1023, 3.9 for 26 weeks at 358; ~16 at 640-767, where 26 weeks spread over up to 720 px;
  the minimum was 3 until Wide layout), so the graph and the legend line end flush with the column's right edge. Days stay
  10 px squares, 3 px apart in a column.
- Phone steps for the dense sections (polish 2m, <640 only; from 640 up they keep the values in section
  4): Tech stack, GitHub activity and Let's talk put 4 px between eyebrow and heading and 24 px between
  heading and content. Inside them:

  | <640 | Before 2m | Now |
  |---|---|---|
  | Tech stack: between groups · group heading → chips · between chip rows | 16 · 8 · 8 | 24 · 12 · 12 (chips keep 8 px apart in a row, so they wrap as before; every width since polish rhythm) |
  | Activity: calendar → total · total → "View profile" row · that row → "Updated" | 8 · 0 · 0 | 16 · 8 · 8 (text to text about 12 → 20) |
  | Let's talk: heading → line · line → email pill · pill → links · between links | 8 · 16 · 12 · 8 | 12 · 24 · 16 · 12 (every link 44 px tall; Resume 8 px narrower). Polish rhythm: 16 · 24 · 24 · 24 visible (header and button-row rules above) |
  | Let's talk line height (16 px text, wraps to 3 lines at 360-390) | 24 | 26 |
  | Footer: above the rule · rule → © line · © line → wordmark | 40 · 24 · 32 | 56 · 32 · 40 (above the rule 72 since polish rhythm: the section gap) |

- Header height: 64 px (site 1 measured).
- Experience logo circle `--logo-size`: 32 px (<768), 36 px (≥768), switching where the h3 grows to
  20 px. Its top sits at `--type-h3-cap-top`, the top of the title's capitals: Manrope's caps start
  0.337em above the middle of the line, so 7.9 px (<768) and 7.3 px (≥768) below the line's top.
  From 768 the circle spans the title's cap top to the org line's baseline (M5a).
  Below 640 there's no timeline (4.3) and every circle is 40 px, as tall as the org and place lines beside it.
- Gutters: 16 px (<640), 24 px (≥640). Site 1 uses 12 px; 16 px is the minimum comfortable
  touch gutter.

### 2.6 Layout, max width, breakpoints
- Single centered column, **max-width 1056 px** (`--container-page`, 66rem) including gutters (Wide layout,
  Aarush's call; 768 px until then, site 1's `max-w-3xl`). Content width: 1008 px from 1056, viewport − 48 px
  at 640-1055, viewport − 32 px at <640. The header, hero, sections and footer share it through `page-column`.
  Body text stays at `--container-measure` (65ch).
- Two-column sections (Wide layout; `ui/SectionStage.astro`): every section but the hero (Projects since the
  Projects section milestone), which has the same two columns in its own grid (4.2, Hero layout).
  From 1024: `grid-template-columns: var(--stage-title-width) minmax(0, 1fr)` (15rem), column gap 4rem, so a 240 px title column (eyebrow,
  h2) and the content in 704 px (672 at 1024), their tops level. Below 1024 the title sits above the content, as
  before. Markup: `section.stage.pt-section > div.stage-title > div.stage-title-inner` (eyebrow, h2, `.stage-line`), then
  `div.stage-body` (the slot); its first item is `mt-heading stage-first`. Each section comes directly after the
  one before it in `<main>`, with no script, style or dialog between them (Projects keeps its menu and scripts in the slot).
- Breakpoints: Tailwind defaults, the same on sites 1 and 2 (measured media queries): `sm 640`,
  `md 768`, `lg 1024`, `xl 1280`. The layout changes only at 640, 768 and 1024.
- Site 1 uses no CSS grid (flex only). Ours uses grid for projects and tech cards.

### 2.7 Radii and shadows
| Token | Value | Source |
|---|---|---|
| `--radius-sm` | 6 px | site 1 chips/buttons (4 px ×28, 6 px ×24) |
| `--radius-md` | 8 px | site 1 cards/images, site 2 icon tile |
| `--radius-lg` | 12 px | site 2 tech card |
| `--radius-full` | 9999 px | site 3 pill buttons, status dot |

Shadows: site 1's are light-theme (`0 1px 3px rgba(0,0,0,.1)`, a 1 px zinc ring) and don't read on
dark. Elevation comes from surface color and borders instead. One token:
`--shadow-overlay: 0 8px 24px rgb(0 0 0 / .4)` for the header after scroll and the menu panel.
Polish 2a adds `--shadow-glass-card` (`0 12px 32px -8px` black 60% plus `0 2px 6px` black 30%) for
the glass cards (8.8); on black it shows only where something lit sits behind a card's edge.

### 2.8 Motion
M9a replaced the motion tokens; section 8.5 is the current set. The M1-M9 values, for the record:

| Token (until M9a) | Value | Source (measured) |
|---|---|---|
| `--dur-fast` | 150 ms (unchanged) | site 3 nav/footer link color (`.15s`) |
| `--dur-base` | 200 ms (240 in M9a) | site 2 card bg/border (`.2s`) |
| `--dur-slow` | 300 ms (420 in M9a) | site 3 row meta shift (`.3s`); CTA sweep measured ~380 ms, shortened |
| `--dur-reveal` | 500 ms (retired) | site 3 reveal ~650-800 ms, shortened |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` (retired, `--ease-out` / `--ease-in-out`) | sites 2 and 3 transitions |
| `--ease-out-soft` | `cubic-bezier(0.21, 0.47, 0.32, 0.98)` (retired) | site 3 blur-fade (WAAPI timing) |
| `--stagger` | 40 ms (unchanged) | site 3 menu stagger ~65 ms, hero 100-150 ms steps, shortened |

Added in Phone layout: `--ease-drawer`, `cubic-bezier(0.32, 0.72, 0, 1)`, for the phone menu's panel, bars and links
(4.1). It sets off at once and settles softly, like an iOS sheet.

Added in Tilting project cards: `--ease-snap`, a 25-stop `linear()` spring for a featured card moving between its poses
(4.4). One swing about 10% past and back, 1% under, then exactly at rest. Without `linear()` (Safari < 17.2) it's `--ease-spring`.

Reduced motion (`prefers-reduced-motion: reduce`): durations become 0.01 ms (delays 0), reveals
don't run (sections render in place), the header shadow is hidden (and the progress bar was, until Wide layout),
`scroll-behavior` is `auto`, there's no lift, nudge or press scale, and every sweep, fill, trace and
label roll becomes an instant swap (M9: state changes stay, motion goes). M9a adds: no cursor glow,
no wash drift or breathing, no hero intro, no arrow nudge, and the nav wave swaps instantly.

---

## 3. Interactions

### 3.1 Site 3, everything measured
| # | Effect | Trigger | Property / values | Duration / easing / delay | Verdict | Reason |
|---|---|---|---|---|---|---|
| 1 | Nav link color | hover | `#ffffe3 → #18a0fb` | 150 ms, standard, 0 | KEEP | Cheap, clear feedback |
| 2 | Footer link color | hover (group) | `→ #18a0fb` | 150 ms, standard | KEEP | Same as 1 |
| 3 | Case/project row title | hover (group) | `translateX(0 → 48px)` + color `→ #a374ff` / `#00bad5` | 500 ms, standard | ADAPT | Recolor to accent; slide shrunk to 4 px arrow nudge inside cards |
| 4 | Row meta / metric | hover (group) | meta `+48px`, metric `−48px` | 300 ms, standard | DROP | Large text motion inside a card is distracting |
| 5 | Rounded CTA fill sweep | hover | circle `#18a0fb`, 125% × 150% of button, rises from below to `top: −25%`, width grows to 150% | ~380 ms, accelerating (ease-in) | ADAPT | Pure CSS `::before` translateY, 300 ms standard; dark text on fill for contrast |
| 6 | Magnetic button | pointer move over CTA | `translate` toward pointer up to ~41 px x / −12 px y, spring overshoot, settles ~500 ms | spring | DROP | Per-mousemove JS; the target moves away from the pointer |
| 7 | Social dock magnify | pointer proximity | icon 40 → 60 px by distance; neighbors 53/46 px | spring | DROP | JS on mousemove, layout shifts, no touch equivalent |
| 8 | Hero blur-fade entrance | load | opacity 0→1, `blur(6-10px)→0`, `translateY(12px)→0` | 800 ms, `cubic-bezier(.21,.47,.32,.98)`, delays 100-1300 ms | ADAPT | No entrance on h1/lead (LCP); only status pill and avatar fade, 500 ms, no blur |
| 9 | Scroll reveal | element enters view | opacity 0→1, `blur(10px)→0`, `translateY(28px)→0`; resets and replays on every re-entry | ~650 ms, ease-out | ADAPT | Once only, opacity + 16 px, 500 ms soft-out, no blur (`filter` is expensive on big text) |
| 10 | Scroll progress bar | scroll | 3 px fixed top, `scaleX(progress)`, origin left, gradient violet→cyan→yellow, smoothed | follows scroll | ADAPT | CSS `animation-timeline: scroll()` only, no smoothing JS; hidden if unsupported or reduced motion |
| 11 | Status ping | always | `animate-ping`: scale 1→2, opacity .75→0 | 1 s, `cubic-bezier(0,0,.2,1)`, infinite | ADAPT | Static dot; infinite motion distracts |
| 12 | Fake animated cursors | always | translate loops | 1000 ms linear, infinite; labels 2 s ease-in-out | DROP | Distraction, infinite motion |
| 13 | Hero cell grid hover | hover cell | `opacity → .8` | 150 ms, standard | ADAPT | Static CSS background grid only, no hover |
| 14 | Logo marquee | always | `scroll` keyframe | 40 s linear infinite | DROP | Brief forbids marquee |
| 15 | Border beam / pulse | always | animated border light / pulse | `calc(var(--duration)*1s)` / 2 s infinite | DROP | Decorative infinite motion |
| 16 | Smooth scroll (Lenis) | wheel/touch | eased scroll position | continuous | ADAPT | Dropped in M1 (hijacks native scroll). Since Eased wheel scrolling: the wheel only, never touch (8.53); anchors still use CSS `scroll-behavior: smooth` |
| 17 | Mobile menu open | tap toggle | overlay opacity 0→1; links opacity 0→1 + `translateY(28px)→0`, staggered ~65 ms | overlay ~280 ms; links ~400 ms ease-out | ADAPT | `<dialog>`; 200 ms overlay, links 16 px, 300 ms soft-out, 40 ms stagger |
| 18 | Mobile menu close | tap / Esc | all links fade + drift down ~31 px together | ~200 ms | KEEP | 200 ms fade, no drift |
| 19 | Menu a11y | — | `aria-expanded`, `aria-label` swap, body scroll lock, Esc closes | — | KEEP | Plus focus return to the toggle (dialog does this) |
| 20 | Sticky header | scroll | fixed, `bg #0e100f/80%`, `backdrop-filter: blur(12px)` | — | KEEP | Sticky (not fixed), same treatment |
| 21 | Focus style | keyboard | browser default `rgb(0,95,204) auto 1px` | — | ADAPT | Custom 2 px accent ring, 2 px offset |
| 22 | Custom cursor | — | none (body `cursor: default`) | — | n/a | Nothing to port |
| 23 | Page transitions | — | multi-page Next.js routes | — | DROP | One-page site; no view transitions needed |

### 3.2 Site 1, notable
| Effect | Measured | Verdict | Reason |
|---|---|---|---|
| List row hover lift | bg `→ #fafafa`, `scale(1.005) translateY(−2px)`, no transition (instant) | ADAPT | Project card: `translateY(−2px)` + border-strong, 200 ms standard |
| Button border | `border-color .25s` | ADAPT | Folded into `--dur-base` |
| Link hover | `#646cff → #747bff` | DROP | Off-palette; we use the site 3 link color |
| GitHub cell tooltip | "N contribution on DD.MM.YYYY" | ADAPT | CSS tooltip on hover and keyboard focus (one Tab stop, arrow keys), same text as the cell's accessible name; screen-reader summary (M7) |
| Projects carousel arrows/dots | JS slider | DROP | Replaced by a static grid |
| Sound toggle, audio clip | audio | DROP | Distraction |
| Focus style | browser default | ADAPT | Same custom ring as above |

### 3.3 What we build (M9, as built; retimed in M9a)
M9a moved every effect below onto the 8.5 tokens (in timing on the way in, 1.3x slower out timing
on the way back); the current durations are in 8.13. The descriptions below still hold.

All CSS unless noted. Only `transform` and `opacity` animate, plus the listed exceptions: text color
on links, `clip-path` and `stroke-dashoffset` on the email button's icon and
border, and `clip-path` on the GitHub and LinkedIn icons and the phone menu's panel. Nothing changes layout, so nothing shifts.
Hover rules need a hover-capable fine pointer (`(hover: hover) and (pointer: fine)`) for the M9
components and `(hover: hover)` for the older ones; keyboard focus (`:focus-visible`) plays the
same effect plus the focus ring, so focus is always at least as visible as hover. There are no
cursor effects in M9 (the real cursor is never hidden; M9a's background glow follows it, 8.6). The
M9 timings were the 2.8 tokens: fast 150, base 200, slow 300, reveal 500 ms, stagger 40 ms;
`standard` = `cubic-bezier(0.4, 0, 0.2, 1)`, `soft-out` = `cubic-bezier(0.21, 0.47, 0.32, 0.98)`.

| Interaction | Where | What moves | Duration / easing | Site 3 source |
|---|---|---|---|---|
| Link color | nav, menu, footer, text links | `color` → `link-hover` | 150 standard | #1, #2 |
| Active section | header nav, menu (small script, IntersectionObserver) | `aria-current="true"` + `color` → accent for the section crossing a band 30% down the screen (a line at 40% with a 24 px buffer since polish 2c, 8.9); the last linked section at the page's end; a clicked nav link stays current until the visitor scrolls by wheel, touch or keys | 150 standard | #17 menu's active item |
| Copy-email hover/focus | CopyEmailButton | accent stroke drawn clockwise from the top left (`stroke-dashoffset` 1 → 0); right end slides out 24 px; copy icon `scale(0 → 1)` + 12 px outward | stroke 300 standard, 40 ms after the grow; end and icon 150 standard. Leave: icon shrinks at once, stroke un-draws 300, end returns after 150 | #5 (CTA), shortened |
| Copy-email press | CopyEmailButton (small script) | envelope fill rises bottom → top (`clip-path`); check draws (`stroke-dashoffset`); address rolls up and out, "Copied!" rolls up in (`translateY`) | fill + roll 300 standard, then check 200 standard; holds 1500; back in reverse (check 200, then fill drain + roll 300) | #5 |
| Copy-email fallback | CopyEmailButton | "Press Ctrl/Cmd+C" tag slides up 8 px and fades in above the pill; address selected | 150 standard; 5 s or until copied | n/a |
| Resume sweep | ResumeButton | violet comes in from the left edge and drains back right to left, translate only: filled pills slide a violet/cream strip one width right; outline pills reveal violet with a dark label copy through a counter-translated window | 300 standard, both ways | #5, sweep turned sideways |
| Brand icon fill | SocialLink | brand copy of the icon revealed bottom → top (`clip-path: inset(100% → 0 0 0 0)`) | 300 standard | replaces #7 (dock) |
| Brand label | SocialLink | GitHub: `color` → green; LinkedIn: underline `scaleX(0 → 1)` from the left | 150 standard / 200 standard | #1 |
| Press | Button, ResumeButton, SocialLink, CopyEmailButton | `scale(.98)` on `:active` (.97 with a spring release since polish 2h, 8.38) | 150 standard (spec said 100; `--dur-fast` is the nearest token) | site 1 |
| Project card | ProjectCard | `translateY(-2px)`, arrows `translateX(4px)`, plus M4's border, fill and title color (replaced in M9b, 8.15) | 200 standard | #3 shrunk; site 1 row lift |
| Scroll reveal | sections after the hero (small script, IntersectionObserver, once) | `opacity 0 → 1`, `translateY(16px → 0)` when the top passes 85% of the screen | 500 soft-out | #9 without blur, once |
| Hero entrance | avatar, status pill (M9; replaced by the 8.11 intro, and the pill by the location line in polish 1) | `opacity 0 → 1` | 500 soft-out, 40 ms apart | #8 without blur or rise |
| Progress bar | page top | `scaleX(progress)` on a CSS scroll timeline | follows scroll, linear | #10 without smoothing |
| Header shadow | sticky header | `--shadow-overlay` pseudo-element `opacity 0 → 1` over the first 64 px of scroll | follows scroll, linear | 2.7 |
| Menu open (Phone layout; a fade until then) | `<dialog>` | the panel unrolls from the header (`clip-path`); the three bars fold into the X (`transform`); links `opacity` + `translateY(-12px → 0)` | panel, bars and the links' move 504 `--ease-drawer`; the links' fade 420 ease-out, 40 ms apart from 75 ms in | #17 |
| Menu close | `<dialog>` | the same backwards: the panel rolls up into the header, the X unfolds into the bars; the links go together | 504 `--ease-drawer`; the links' fade 195 ease-out | #18 |
| Focus ring | every control | 2 px accent outline, 2 px offset, `:focus-visible` only (never plain `:focus`) | instant | #21 |

Component notes:
- **CopyEmailButton** (`ui/CopyEmailButton.astro`): the site's one email control, in the hero,
  Contact and the mobile menu (the footer's copy went in M9d). No mailto anywhere. An outline pill: envelope (18 px)
  and the address. The resting outline is two pieces, so the right end can slide out (transform);
  the button's box always holds the grown pill (24 px: the copy icon and its gap), so neighbors
  never move. The accent stroke is an SVG rect at the grown size with `pathLength="1"`. On touch
  (no hover) the pill starts grown with the icon showing. Pressing copies with the Clipboard API,
  announces "Copied!" (`aria-live="polite"`), keeps the address's width, and holds 1.5 s after the
  in-animation; another press only restarts the hold (same state, so nothing stacks). If the
  Clipboard API fails, the address is selected and a "Press Ctrl/Cmd+C" tag shows above the pill;
  copying with the keyboard then plays the confirmation. While copied the pill stays grown and
  outlined. It's as wide as its text everywhere (Phone layout; until then it filled the row below 640 in the hero
  and Contact). Without JS it's the address as plain
  text in the same pill (`select-all`). Accessible name "Copy email address <address>".
- **ResumeButton** (`ui/ResumeButton.astro`): filled (cream, hero) or outline (header, Contact). Everything that moves only translates, inside one rounded clip (the pill's border box),
  and overshoots the pill by 2 px on each side, so only the clip forms the rounded ends.
  - Filled: one strip twice the pill's width, violet on the left half and cream on the right, slides
    right by half its length; the dark label passes AA on cream (18.79) and violet (5.91) throughout.
    One layer, so no seam and no cream under the violet's edge.
  - Outline: the light label would fail on violet (3.18), so violet and a dark copy of the label sit in
    a window that slides in from the left while its content slides back by the same amount; every
    glyph is light over the page or dark over violet at every frame.
  - The moving layers keep `will-change: transform`, so they render the same at rest, mid-sweep and
    after.
  - History (M9 preview fixes): a cream background under the violet bled through its anti-aliased
    edge; layers promoted only while animating were clipped differently until the animation ended;
    the violet was first a `scaleX` layer, and a scaled layer keeps the raster it was drawn at, so GPU
    Chrome stretched it and the hovered pill's right end came out flattened (up to a device pixel off
    the resting shape); layer edges landing exactly on the pill's ends added their own
    anti-aliasing there.
- **SocialLink** (`ui/SocialLink.astro`): GitHub and LinkedIn everywhere they appear (hero, Contact,
  the activity section's "View profile"). `labels`: `always` or `sm` (a 44 px icon square below
  640). M9's `never` (icon only at every width) was the footer's and went with it in M9d. The base icon keeps its resting color; only the rising copy colors
  it. Accessible names are "<label or ariaLabel> (opens in a new tab)".
- **ScrollReveal** (`ui/ScrollReveal.astro`, home page only): hides only sections still below the
  screen when it runs and never a `/#link` target or anything before it, so nothing is hidden
  without JS and nothing blinks out. Hidden sections stay in the tab order; focusing into one shows
  it at once. Print shows everything. (M9c: per block instead of per section, 8.17.)
- Dropped or kept as is: GitHub calendar tooltips appeared instantly until polish 2j (M7; since 2j they fade
  in and settle 2 px, and their day grows, 8.40);
  no cursor effects, magnetic pull, dock magnification or infinite motion (3.1).

---

## 4. My page, section by section (final order)

Site 1's order is Hero → Career → Skills → Projects → GitHub, and ours keeps that relative order:
Hero → Experience & Education → Projects → Tech stack → Activity → Contact. (M1 put Projects
straight under the hero; Aarush moved them after Experience & Education in M5. The nav follows the
page order.)

Content (M10b): every word and image below comes from YAML in `src/content/`, edited in Pages CMS
(`.pages.yml`; field by field in docs/CMS.md). Settings (`settings/site.yml`) holds the name, links,
resume, SEO text and footer; Sections (`settings/sections.yml`) each section's visible toggle,
eyebrow, heading and nav label, so the eyebrows and headings quoted below are the defaults. The hero
always shows; a hidden section leaves no gap (sections are spaced by their own top padding) and drops
its nav link. Design stays in code.

**0. Scroll progress bar: removed** (Wide layout, Aarush's call). From M9 it was a 3 px gradient bar fixed to
the top of the page. `--gradient-brand` stays for the favicon and the OG image (8.4).

**1. Header** (site 1 height + site 3 treatment)
- Purpose: orientation, and from 768 one-click Resume from anywhere. On phones Resume is in the hero, the open menu
  and Contact (Phone layout, Aarush's call).
- Content: "Aarush Penmetsa" home link · Experience · Projects · Stack · **Resume**
  (outline pill, opens `/resume.pdf` in a new tab; since M10b a prerendered endpoint,
  `src/pages/resume.pdf.ts`, serves the PDF chosen in Settings there, whatever it's called).
- Nav (M9): Experience, Projects, Stack, in page order; since M10b the labels are Sections' nav labels
  and a hidden section's link is left out (`src/lib/site.ts`). Activity was
  dropped from the header and the menu (Aarush's call; Stack was dropped too, then put back after
  the preview); the GitHub activity section keeps its id (`#activity`), and nothing else linked to
  it. Contact was dropped the same way in polish 1 (Aarush's call): the section keeps `#contact`,
  nothing links to it, and while it's read Stack stays current (the nearest linked section above).
  Links keep their even spacing: each is `px-2.5` with no gap, so the space between labels is
  20 px.
- Layout: sticky, 64 px, aligned to the 1056 column, frosted glass (M9a, 8.8; it was `bg/80% +
  blur(12px)`), 1 px bottom border.
  - 1440/768: all links inline, `small` size, muted; the active item and the hover preview are the
    color wave's (M9a, 8.9).
  - Below 768: the full name, the theme switch and the menu button, nothing else (Phone layout; the switch since Light mode).
    Before Phone layout a compact Resume pill sat between them, and below 360 the name was cut to its initials to make room.
  - Theme switch (Light mode, 8.58; `Header/ThemeToggle.astro`): a 44 px icon button at every width, between the nav and Resume,
    and on phones right before the menu button. A moon in the dark theme, a sun in the light one. Only there with JavaScript.
- Interactions: link color 150 ms; the section being read is `aria-current` and accent in the nav
  and the menu (3.3); the overlay shadow fades in over the first 64 px of scroll; Resume is the
  outline ResumeButton (sweep); menu dialog at <768 (below). The menu
  footer is a row in the hero's order (polish/elements): the Resume link, GitHub and LinkedIn as 44 px
  icon squares (SocialLink `labels="never"`: icon only at every width, label in the accessible name,
  the usual brand fills on hover and focus), then the CopyEmailButton (M9; it was a mailto link), 24 px
  apart, wrapping (the email pill takes its own line at every menu width). The row's four items join the
  links' entrance stagger after the nav links (`--i` 3-6); under reduced motion they're in place at once, like the
  links. Until polish/elements the row was Resume and email only, and it didn't move.
- The phone menu's motion (Phone layout, Aarush; a fade until then, and the icon just swapped). `data-open` on the
  dialog switches between two states of the same transitions, so a tap halfway turns everything around from where it is.
  - **The panel** unrolls from the header and rolls back up into it: `clip-path` only, 504 ms (`--dur-slow` × 1.2) on
    `--ease-drawer`. Closed, the clip ends at the header's bottom edge.
  - **The header's strip** of the dialog is clear, so the real header and its bottom line show there throughout. The menu
    draws the same name and button on top, in the same place, and the header's own are off (`opacity: 0`) while it's up: nothing
    changes when the dialog comes or goes. The theme switch has no copy in the menu: it fades out as the menu opens and back in
    once it has closed.
  - **The icon** (`Header/MenuIcon.astro`, in both buttons): three bars, all drawn on the middle line and moved 5 px up and
    down, so they meet in the center of the X. They turn 45° with the panel; the middle one shrinks and fades in 150 ms.
  - **The links** drop 12 px into place and fade in one `--stagger` apart, from 75 ms in. Closing, they go together in 195 ms.
  - The panel is solid `bg`, not glass (8.8).
  - **The script**: `showModal()`, then `data-open`. Closing takes `data-open` off, lets go of the page at once (a link's scroll
    runs behind the closing panel) and calls `close()` when the panel's own transition is over. The X, in the menu button's
    place, closes, or opens again while the panel is still rolling up. Widened past 768 px, the menu goes at once.

**2. Hero** (site 1 structure, site 3 color)
- Purpose: who, what, and the three actions, within 5 seconds.
- Content, in order: photo (placeholder until a real one arrives) · `h1` Aarush Penmetsa · role line "Software
  Engineer · UVA '28" with the location line (map pin + "Virginia", Settings' location, none when empty) ·
  one-liner (`lead`, muted; option 1 below) · [Resume ↗] (filled ResumeButton) · GitHub and LinkedIn
  SocialLinks with visible labels at ≥640 · the CopyEmailButton (3.3; BRIEF #5, Aarush's call).
- Layout (Hero layout, Aarush; it replaced polish 1's photo and name row): one grid, `--space-edge` (40 px below
  768, 64 from 768) above it, and the section gap is the whole space below it (2.5).
  - From 1024: the sections' two columns (2.6, `--stage-title-width` and a 4rem gap). The photo sits above the section titles,
    240 px wide and as tall as the text beside it (256 px, 251 below 1072); the name and everything else start on the
    content edge.
  - 640-1023: a 128 px photo with the name and role beside it (24 px gap), then the one-liner and the buttons
    across the column.
  - Below 640: one stack, with a 112 px photo.
  - The photo is a rounded rectangle (`--radius-lg`) with a 1 px border. Files are 240 × 280 at 1x-3x, cropped from the
    center; the browser crops them again to the box: a square below 1024, 240 × 256 from there. From 1024 it has `height: 0;
    min-height: 100%`, so its own 280 px can't make the row taller than the text.
  - The name (2.3) is on one line from 390 up and wraps at its space at 320.
- Buttons, each as wide as its text: ≥768 one row, Resume · GitHub · LinkedIn · email pill. Below 768: the pill on
  its own row, and below 640 GitHub and LinkedIn as icons (44 × 44 tap targets) and 16 px between the rows (Phone
  layout; Resume and the pill filled their rows until then). Visual
  order is DOM order at every width, so the tab order never changes. The row stays packed to the left: the pill's box
  always holds its grown size (M9), so spreading the row would leave it short of the edge and break the 24 px
  spacing (2.5).
- Background: its own faint 64 px grid (`grid-backdrop`: `--color-border` lines over the column and gutters, fading
  out in an ellipse; 8.6). The cursor window lights the grid's lines from above.
- Interactions: on the first load in a tab, the hero intro (8.11); the Resume sweep, icon fills and email trace (3.3).
- Location line: the `map-pin` icon (16 px, from `ui/Icon`, drawn for the site like the rest of the set; decorative) +
  a visually hidden "Location:" + "Virginia", `small`, `text-muted`, no pill or frost. It sits beside the role line, 20 px
  away (under the name until Hero layout), and wraps under it where both don't fit. Muted on bg is 13.79:1.
- Measured (`qa/hero-layout/`; Chrome, WebKit and Firefox at 1440, 1920, 1056, 1024, 768, 640, 390 and 320): no
  horizontal scroll; from 1024 the photo is on the titles' left edge and the text on the content's; hovering and pressing
  the email pill moves nothing else; layout shift 0. The same with real photos, 1600 × 2000 and 200 × 200. The A's foot
  hangs 2.5 px outside the content edge, and from 1072 the name ends 8 px short of the column's.
  With a 15 px scrollbar showing (`sweep.mjs`, 26 widths), the name stays inside the column too.
- One-liner options (option 1 chosen 2026-10-01):
  1. "Computer science student at UVA who builds full-stack web apps and ML projects end to end."
  2. "I build fast, reliable software at UVA, from full-stack web apps to the ML features inside them."

**3. Experience & Education** (site 1 timeline, ADAPT)
- Purpose: credibility (dates, orgs, education) in a scannable F-pattern.
- Content: eyebrow "Background" + `h2` (no resume link: the hero has one, and from 768 the sticky header) ·
  entries: role (`h3`), org (`small`, muted) · location (subtle), dates (`small`, subtle), 1-2
  impact bullets (`body`, muted); no tech tags since polish 2j (Aarush: only the project cards show
  them; roles still list their technologies in the CMS) · Education: its own tile after the roles (University of Virginia, degree TODO,
  "Expected May 2028", optional GPA and honors line, optional "Relevant coursework:" line).
- GPA and honors (polish/elements; education only): optional `gpa` ("4.0/4.0": the GPA, a slash and its
  scale; spaces around the slash dropped; the build rejects anything else, or a GPA above its scale, with
  a plain message) and `honors` (short strings, empty rows dropped like coursework). One line after the
  date: "GPA 4.0/4.0 · Dean's List · …", `small` (the date's style) in `text-muted`, each item kept whole
  (`nowrap`), the line wrapping between items. Screen readers hear "GPA 4.0 out of 4.0" (the slash form is
  hidden from them, an `sr-only` phrase replaces it). Where: from 640 px the date sits on the title row's
  right, so the line is under the school (it spans both columns); below 640, under the date. It isn't on
  the date's own line: there it widened the date's column and pushed the degree onto two lines at 1440
  (tried first, with "Dean's List" and a second honor). Coursework stays its own line, 8 px below.
  Contrast: 11.9:1 on the rendered tile (`qa/elements/count-contrast.mjs`, `SEL=`). Nothing shows when both
  are empty.
- Dates: stored as "YYYY-MM" (Pages CMS's month field), formatted at build time: "May – Aug 2026"
  (same year), "Jun 2024 – Aug 2025", "Sep 2025 – Present" (the role's "current" toggle, M10b; it was
  `end: present`), "May 2026" (one month), "Expected May 2028" (education: "Expected" until the
  graduation month has passed at build time, then "May 2028"). Screen readers hear the dash as "to".
- Order: roles by `order` (lower first; default 999), equal orders newest first (ongoing, then latest
  end, then latest start); then the education tile(s), the same way. Hidden entries are left out.
- Data (M10b): roles in `src/content/experience/` (role, organization, location, start, end or
  current, 1-3 bullets, technologies, visible, order, logo fields); degrees in
  `src/content/education/` (school, degree, location, graduation, coursework, visible, order, logo
  fields). Until M10b both were one collection with `kind`.
- Layout: from 1024 beside the section's title (2.6), its h2 on two lines there. Vertical list with a 1 px dashed `--color-border-strong` rule on the left and 9 px nodes
  (2 px accent ring, bg fill) centered on the first title line; text indented 24 px; entries 24 px
  apart, 32 px at ≥768. Dates right-aligned on the title row.
- Below 640 (Phone layout, Aarush): the roles are one open list, with no timeline and no dots. Education keeps its tile, laid
  out its own way (last bullet here), so it's plain that it isn't one more job.
  - Each role: the 40 px logo at the left edge with the org (bold) and, on a line of its own and without the dot, the
    place beside it, 12 px away and centered on it; 12 px lower the title, then the dates (still `text-subtle`), then the
    bullets another 12 px lower. Everything under the logo is full width, on the same left edge. Without a logo the
    org starts at that edge too.
  - Bullets are 6 px apart, their markers in the section's color.
  - Between two roles, a 1 px line with 28 px on both sides: the section's color at the left, `border-strong` by 35%,
    nothing at the right. None before the first role or after the last: the tile follows, 24 px down, as before.
  - The source order stays title → org → dates at every width (CSS `order` in `ExperienceEntry`): what screen readers and
    search engines get hasn't changed.
  - The education tile leads with the degree, not with a logo and an org as the roles do: the degree and "Expected …", GPA and
    honors if any; 14 px lower the 40 px logo with the school (bold) and the place beside it; then a 1 px `border-card` line, 16 px under
    that and 14 above "Relevant coursework", and one course a line, 4 px apart, with no commas, bullets or chips (a chip would look
    like the tech tags, which are buttons). Everything starts on the tile's left padding. 283 px tall at 390, 170 before, when it was all
    in the 280 px beside the logo and the degree and the courses wrapped. Grid and `order` only: the source order is the same.
  - The bullets about the timeline, the markers and the tile's layout below are for 640 and up, where nothing changed.
- Logos (M5a): a role's logo replaces its node, a circle of `--logo-size` whose top lines up with
  the top of the title's capitals (`--type-h3-cap-top`), so it reads as a mark beside the title and
  org lines. Nodes stay centered on the title's first line. Every marker sits on one vertical axis
  and the rule runs from each marker's center to the next one's, hidden under both. When any role
  has a logo the axis moves to the circle's center (18 px; 16 px <768) and the text indent becomes
  logo size + 12 px (48 px; 44 px <768); dots on roles without a logo center on the same axis. With
  no logos the axis stays at 4.5 px and the indent at 24 px.
  - Circle: `radius-full`, clipped. Plate from `logoBackground`: white `--color-logo-light`, dark
    `--color-surface`, none = no plate (on the timeline it shows `--color-bg`, so the rule's end stays
    hidden like under a node's fill). A 1 px `--color-border` ring is drawn inside the edge, over the
    image, so a white plate keeps its edge on a light background.
  - Image: `alt=""` (the org name next to it is the text), lazy, 36 × 36 with 1x/2x/3x files
    (36/72/108 px) from astro:assets, lossless webp (flat colors and thin strokes blur under lossy).
    Sources are PNG, JPG or WebP; the schema rejects SVG (in Astro 7's build an SVG import becomes
    a component with no file to read and fit).
  - Auto fit (`logoFit: auto`, default), at build time in `src/lib/logo.ts`, by the image's edge
    pixels: a **transparent** edge is trimmed; **one solid color** (98% of edge pixels within 16/255)
    is trimmed and then extended to fill the circle; a **busy** edge (photo, gradient) isn't trimmed
    and the image covers the circle. Trimmed content is centered on its bounding box and scaled so
    its farthest pixel sits 10% of the diameter inside the circle's edge: round marks fill the
    circle, square marks fit by their diagonal, wordmarks fit by their width.
  - Manual fit (`logoFit: manual`): `logoZoom` and `logoOffsetX/Y` place the image as uploaded,
    untrimmed. Zoom 100% = the image's longer side equals the circle's diameter; offsets are a
    percent of the diameter, + right / down. Auto fit computes the same three numbers, and
    /preview/logos prints them as a starting point.
  - `logoBackground: auto` = white if the image has any transparency, none otherwise.
  - Education tile: a logo sits left of the degree in a two-column grid (`--logo-size`, 12 px gap),
    its top at the title's cap top. Without a logo the tile is unchanged.
- /preview/logos (M5a): every entry's logo at actual size next to its title and at 4× (144 px) with
  the circle's outline over the fitted square (dimmed where the circle cuts it), on dark (`bg`) and
  light (`logo-light`) panels, plus the resolved fit and plate. Built for dev, local and Vercel preview
  builds only (an inline integration in astro.config.mjs skips it when `VERCEL_ENV=production`),
  `noindex`.
- Education tile (Aarush, M5): frosted glass (`glass-card`, 8.8) since polish 2a (faux frost from M9a, `--color-surface` before), `radius-md`, card padding (16 → 20), full column
  width, 24 px below the last role (32 at ≥768); same inner layout as a role. With no roles it
  follows the heading at 16 px.
  - Border (M9a, 8.4): one 1 px ring, a gradient from `--color-uva-blue-light` on the left to
    `--color-uva-orange` on the right (mixed in OKLab), drawn by a masked pseudo-element over the
    tile's border. Until M9a it was a split border (UVA Cyan on the left, orange on the
    right, offset 10%), two clipped copies of one real border. Since the color system the ring shows
    only on hover (fine pointer) or focus inside; at rest the border itself is `--color-border-card`,
    the project cards' edge (8.4). Its entrance is the plain block rise; the UVA light that ran once around
    the ring as it scrolled in (8.39) was removed in polish/elements (Aarush's call).
  - Background photo (Education card photo, Aarush): the Rotunda at dusk, on the glass and under the text
    (`EducationBackdrop.astro`; the tile is `EducationTile.astro`). Optional: with none the tile is as before.
    - The entry's `backgroundCrop` is one line (`src/lib/backdrop.ts`): a zoom and an offset for the wide card (from 640 px) and for the
      phone's, then the blur and the darkness. Zoom is the photo's height in % of the card's, since the card's height hardly changes with
      the screen while its width does: what fits from top to bottom at one width fits at all of them.
    - Now: 215% at +20 / -41% and 125% at +36 / -6%, blur 2 px, 55% darker. The whole building shows at every width, between the degree and
      the date, or beside the courses on phones.
    - The photo's edges fade out (24% at the sides, 14% at the top, 8% at the bottom), into the glass.
    - The text keeps its colors. A dark halo right around the letters (six black text shadows, 2-16 px) lets the photo be only a little
      darker: every line has at least 4.5:1 against the brightest pixel behind it (8.57).
    - Decorative (`alt=""`), left out of print and forced colors. Blur, darkness and edges are plain CSS, so the crop tool shows the same.
    - Crop tool: `/cms/education/`, embedded in the Education form (docs/CMS.md). Its two cards are frames of `/cms/education/card/`, the real
      tile in a 1440 and a 390 px wide page. Built in production (the form loads it from there), `noindex`, not in the sitemap. Pages CMS's
      frame allows scripts only: the pages have no origin, so the fonts carry an `Access-Control-Allow-Origin` header (vercel.json), the scripts
      are inline and Copy uses `execCommand`.
  - The school name is bold (`small`, 700, muted). Coursework is `small` 14/20 at 400 instead of
    `body`, so the degree reads first.
- Interactions: none (entries and the tile aren't links; the section has no controls). Logos get no
  hover either: the nodes they replace have none, and a hover would signal a link. The section
  fades in and rises on scroll like the others (M9, 3.3).

**4. Projects** (site 1 content model, our layout)
- Purpose: proof of ability, one click from the nav, right after Experience & Education.
- Content: eyebrow "Featured" + `h2` · the `featured` projects by `featuredOrder`, stacked, four at most
  (`sectionProjects` in `src/lib/projects.ts`; the first ones in All projects order when none is featured, and
  never filled up with projects that aren't featured; the first one's image has a gentle scroll parallax) · two
  buttons under them, aligned left with the cards: "View all projects" (outline Button, grid icon; opens the All
  projects overlay, 8.21, or /projects without JS) and "All repos on GitHub ↗" (an outline FillLink: GitHub's green
  fill, label and outline, arrow nudge; "View all repos" until M11, when the fresh-eyes review couldn't tell the
  two apart). Side by side, each as wide as its text; below 640 their side padding is 16 px and they're 8 px apart, and on a
  narrow phone the second wraps under the first (Phone layout; stacked full width until then). (Projects section milestone, Aarush's call. From
  polish 2e the section was a grid that always showed four, filtered by a technology, 8.33.)
  Both always render (8.48): project-cards-v2 showed "View all projects" and the overlay only with more
  than four visible projects, and Aarush put them back right after.
- Data (M9e): `visible` (default true; hidden projects show nowhere), `featured` (default false: the
  section is a curated set), `featuredOrder` (the section; empty means `allOrder`'s place) and `allOrder` (All
  projects; empty sorts last, then by title). They replace `order`. `src/lib/projects.ts` reads them
  (`getProjects`: visible, by `allOrder`; `sectionProjects`). M10b puts them in the Pages CMS form,
  with `technologies` (1-6 references to the technologies collection, by file name; the tags, in
  order), `showGithub` / `showDemo` (a button shows when its toggle is on and its URL is filled; a
  missing one needs `linkNote`) and `showStars` (below).
- Image box (project-cards-v2, 8.47; `ProjectFrame.astro`): 16:10 for every frame, so a card's height
  never depends on it, clipped to the card's top corners, inside a solid frame in the card's accent
  (`--card-accent`, from the project's `accent`) on all four sides: 3 px, 4 from 640 (`--card-frame`; Wide layout,
  Aarush's call; a 1 px `--color-border` line under the box until then). It shows at rest, in every
  `imageFrame` type and on the All projects cards, and sits inside the card's surface, so it lifts and tilts with
  the card; the glare passes over it like the rest of the card.
  `imageFrame` picks what's inside (`none` by default); everything in a frame is sized in container units
  of the box (cqw), so it scales with the card:
  - `none`: the image edge to edge (below).
  - `browser`: a window inset 4.5% of the box's width on every side, on `--color-surface`, corners
    `radius-md` - 1 px (the card's inner radius), a 1 px `--color-border` edge. Its bar is 8% of the box
    (28 px on a 352 px card) in `--color-surface-hover`: three 8 px dots in `--color-border-strong` 5 px
    apart, and the live demo's hostname (`www.` dropped; none without a shown demo link) centered in
    `type-caption` `text-text-subtle`, cut with an ellipsis. The screenshot fills the rest (2:1), cropped
    from its top (`imageFocus` is ignored). The bar is `aria-hidden`: the Live demo link says where it goes.
  - `phone`: the image, plus up to 2 `moreImages`, each in a 9:19.5 phone: a 1 px `--color-border-strong`
    outline, corners 14% of its width, a 4.5% bezel in `--color-bg`, a notch (a pill 32% of the phone
    wide, in the bezel color) near the top of the screen. Centered in a row on `--color-surface` over a
    faint glow (an ellipse of the card's accent at 14%). One phone: 24% of the box wide (52% tall). Two:
    22% wide, 8% apart. Three: 20.5% wide with no gap, the image in the middle at 1.14x, in front of its
    neighbors (overlapping each by ~1.4%) with `--shadow-glass`. Every phone clears the box's edge (at
    352 px: 18 px for one, 21 for three; 13-15 px at 320). Screens crop around `imageFocus`; the extra
    screens have empty alt text (the image's alt describes the set).
  - Files: every screenshot is an astro:assets `<Picture>` with explicit dimensions, lazy: the browser's
    2:1 at 320/640/960 px, each phone screen at 160/320/480 px, their `sizes` the card's scaled by the
    frame (91% and 21.8% of the card). The hover zoom (C8) and the first card's parallax move each
    screenshot inside its own window or screen; the glare and tilt cover the whole card as before. The
    All projects cards (lite) use the same frames.
- Card: image (16:10, explicit 720 × 450 box, in a frame that clips it to the card's top corners).
  Since M10b a raster image is an Astro `<Picture>`: AVIF and WebP (the source format as the
  fallback) at 360/720/1080 px, cropped to 16:10 at build time around `imageFocus` (center, top or
  bottom), which also sets `object-position` (the crop for sources smaller than a width, which aren't
  enlarged) and the hover zoom's origin. SVG placeholders stay one `<Image>` file (they can't be
  converted). Then the `h3` title with the GitHub stars on its right (below), role (`small`, subtle) and,
  since project-cards-v2, the dates after it ("Solo, full-stack · Dec 2025 – Present"; below), one-line
  what-and-why (`body`, muted), a row of
  0-3 metrics (below; M10a, replacing the impact line), tech tags (`caption` chips, 1 px decorative
  border in the card's accent), then "GitHub ↗" and "Live demo ↗" as FillLinks (GitHub green and
  `--color-demo` liquid fills, 8.15), pinned to the card bottom, and a short reason (`small`, subtle)
  when one is missing. Since project-cards-v2 the reason is on the link row, after the links (12 px of
  its own padding, like a link's), wrapping beside them from 640 px; below 640 it may drop under them.
  (M11 put it on its own line above the links; under them before that.)
- Dates (project-cards-v2): optional `start` and `end` months ("YYYY-MM", the experience entries'
  `month` type) and `current`. Formatted by `src/lib/dates.ts` as on the timeline: "Dec 2025 – Present"
  (current), "Jun – Aug 2026", "Dec 2025 – Jan 2026", "Dec 2025" (start alone, or end = start). After the
  role and " · " on the role line, `type-small` `text-text-subtle`; the line may break after the dot,
  never inside the dates; `<time>` elements, the dash read as "to". Nothing shows without `start`; the
  schema rejects an end (or current) without a start, and an end before the start. Dates never sort:
  Featured order and All-projects order stay the only order.
- Balance (project-cards-v2; now for the portrait cards side by side at 640-767, the overlay and /projects): a row's cards share a height and the links sit at the bottom, so the shorter
  card has an empty band above its links (Neurotech: ~110 px on main). The band comes from the taller
  card's extra lines, so the content rules keep it small: the link note shares the link row, the dates
  share the role line, and metrics stay short (below; 8.47, 8.48).
- Metrics (M10a, 8.23; `ProjectMetrics.astro`): `metrics` is a list of 0-3 rows, each `text` (what the
  card shows, a number where possible) and an optional `type` (`auto`, the default, or `users`,
  `percent`, `speed`, `time`, `money`, `downloads`, `other`). `auto` is detected from the text
  at build time; an explicit type always wins. Each type maps to an icon and an accessible label in
  `src/data/metric-types.ts`, one line per type.
  - Length (project-cards-v2; 60 since 8.48, Aarush's pick): at most 60 characters, about two lines in a
    352 px card. The text column is 290 px at about 7 px a character, so 40 or fewer fit on one line (48
    measured 334-349 px). Over 60 the build prints `[metrics] warning: "<title>" (<file>) Metric N: "<text>"
    is N characters; keep metrics to 60 (about two lines in a card) ...` and goes on; the CMS field states
    the limit and the one-line length.
  - Look: 12 px under the summary, a row that wraps (16 px between metrics, 4 px between lines). Each is
    a 14 px icon centered on the first line, 6 px, then the text in `small` (one step below the card's
    `body`), text in `text-subtle` (a tier under the summary's muted; `text-muted` in the color system), icon in the card's accent (`--card-accent`; color system, it was all
    `--color-metric` yellow). Same for every type; only the users dot is green (`--color-live`). Until
    M10a: one line, a semibold yellow number and muted text.
  - Accessibility: a `<ul role="list">`; the icon is `aria-hidden` and a visually hidden "<label>: "
    goes before the text ("Users: 120 weekly active users"), as the hero does with "Location:". The
    text always carries the meaning, so the icon and its color are never the only signal.
  - The users dot is still at rest; it pulses only while the card is hovered or keyboard-focused
    (Aarush, after the PR; it first pinged three times as the card appeared).
  - Placeholders 1-4 show all seven types. An eighth, `stars`, was dropped after the PR (Aarush):
    GitHub stars have their own field (next bullet), and a metric about stars now reads as `other`.
- GitHub stars (M10a, after the PR; `ProjectStars.astro`): since M10b fetched, never typed: when
  `showStars` is on and `github` is a repo URL, scripts/fetch-github.mjs reads the repo's count into
  src/data/github.json at build time (keeping the last good count when GitHub fails) and the card
  shows it, with or without the GitHub button; on without a repo URL, the build warns. (Until M10b an
  optional, hand-typed `stars` number.) Shown on the right of the title row: the count, short ("1.2k", "86"; `src/lib/count.ts`, rounded down,
  plain arithmetic), then a 14 px star, in `small` and `text-subtle`, so it reads after the title. Its
  box is one h3 line tall, so it's centered on the title's first line however the title wraps; 16 px
  between them leaves room for the title's 4% hover growth (at least 14.8 px left at 390). Screen
  readers get the exact count ("1,200 GitHub stars"); the visible count and the star are hidden from
  them. Empty, missing or 0: nothing shown. Hover or focus twinkles the star once with the title
  (60 ms); not on lite cards, touch or under reduced motion. Until then GitHub stars were a metric in
  the yellow row ("1.2k GitHub stars").
- At rest (polish 2a): frosted glass (`glass-card`, 8.8): the page behind blurs under a diagonal
  sheen, and the glass's 1 px edge is the card's border: one even `--color-border-card` line since
  polish 2k (8.41; polish 2a's was brightest at the top-left). M9c had a faux
  frost (surface at 90%) inside a 1 px `--color-border` ring; M9b showed a bare ring at rest and faded
  the frost in on hover.
- Colors as data, dropdowns in Pages CMS (polish 2g, 8.37; M9b-M10b offered five palette names):
  - `accent`: Auto (the cover image's most vibrant color, the default), Image color 1-5, one of 18
    presets, or Custom hex (`accentHex`). Tints the glare, the hover ring and the tags; never the
    links (8.15). Lightened at build time to 3:1 on the card when it needs to be.
  - `shimmerFrom` / `shimmerTo` (M9c): the title shimmer's band, from one color to the other. The same
    choices plus Match accent (`accent`), with `shimmerFromHex` / `shimmerToHex`. Default Match accent →
    Image color 3 (light vibrant). Lightened at build time until every frame of the band has 4.5:1.
  - Empty or missing means the default. The placeholders keep their colors, written out: violet,
    pink, aqua (aqua → blue), orange (orange → rose), rose; the others violet → pink.
- Images all load lazily: the section starts below the first screen at 390, 768 and 1440, so the
  LCP is the hero one-liner (M5).
- Poses (Tilting project cards, Aarush's design; `src/scripts/card-lean.ts` sets `data-lean` on each `<li>`, the CSS is in
  `Projects.astro`). Only the featured list: not All projects, not /projects.

  | `data-lean` | Which card | `rotate` | Opacity (`--card-fade`) | |
  |---|---|---|---|---|
  | `now` | the one in focus | 0 | 100% | |
  | `next` | the row below it | 3° | 90% | |
  | `later` | further down | -4° | 75% | 2rem lower |
  | `past` | above it | -1.5° | 90% | |

  - In focus: the last card whose top part (half its height, 140 px at most) has risen a third of the way up the screen, once the row above
    it has its top under the header (64 px), so a card you're reading never loses the focus (the middle of the screen, whatever the row above did, until Fuller page). Going
    back up it changes 24 px later, so resting on the line can't flicker. Before the first card gets there, none is straight.
  - The pose changes at that point and plays by itself: `rotate` and `translate` over 1.7 × `--dur-slow` (714 ms) on
    `--ease-snap`, the fade over `--dur-slow` on `--ease-entrance`. A card is never left half straight.
  - Cards side by side (640-767) share a pose. Below 768 every angle is × 0.6 (`--lean`): upright cards swing their corners further.
  - A mouse moving onto a card, or keyboard focus in it, straightens it. It leans again when the pointer leaves the list or the page
    scrolls 40 px on. The browser's own scroll to a focused link doesn't count (1 s).
  - The fade is on the glass and the content, never around them, so the glass keeps its blur. It's a registered number, `--pose-fade`,
    that moves on `.card-lean` and that both inherit, not a transition of their `opacity`: `stage-end` (8.52) always holds that,
    and Chrome starts no transition on a held property (the fade jumped in one frame). Set on the glass itself it
    didn't work either: Chrome leaves it out under an added animation, and WebKit doesn't re-read it in a keyframe. With `inherits: false`
    WebKit left the opacity where it was.
  - Reduced motion, no JavaScript and print: every card straight and in full color.
  - To change it: the three `rotate` and three `--card-fade` values in `Projects.astro`.
- Layout (Projects section milestone): the section's two columns (2.6), cards 32 px apart in one list (24 until Tilting project cards;
  still 24 between the two side by side at 640-767).
  - From 768 landscape cards (`row`, `data-row`), 704 px wide from 1056 (672 at 1024, 720 at 768): a 20rem image
    column and the text beside it, 24 px apart. The image box is on top of the tags; the title, role, summary and
    metrics are on top of the links. The bottom row is as tall as its taller side, both centered on it, 16 px under
    the content; the padding is `--spacing-card`, 8 px less at the bottom (the links have their own). The image
    box has all four corners rounded (`radius-sm`). `.card-content` is `display: contents`, so the DOM order stays
    image, text, tags, links. CSS layout only: every interaction is 8.15's.
  - 640-767: portrait cards, two side by side. Below 640: one column.
  - Images: `sizes` 312 px from 768 (20rem less the 4 px frame), half the column from 640, the column below.
  - Spacing below 768 (Phone layout): the links are 44 px tall around 20 px of text, and that room counts as the
    space over and under them (`.card-links`: 4 px above, -12 px below), so the text ends 16 px from the card's edge on
    every side. A link note is as tall as a link, so it does too when it drops to a row of its own.
  - Compact cards (`compact`, `data-compact`: All projects and /projects) below 640 (Phone layout, Aarush: a shorter, easier
    list): a 7rem image (2 px frame, `radius-sm` corners) beside the title and role, 14 px apart and centered on each other, then
    the summary, metrics, tags and links across the card. In a browser frame the dots shrink to 3 px and the hostname goes.
    Images: `sizes` ends in 112px, and the smallest files (360 px; 320 in a browser, 160 in a phone) cover that at 3x. A grid on
    `.card-body`; the DOM order is the same. The home page's featured cards keep their large image.
  - /projects: 2 columns 24 px apart, 492 px cards, with `sizes` to match (8.49). The overlay keeps 352 px columns.
    Both keep the portrait card (they don't pass `row`), and cards in a row share a height.
- Tag targets (project-cards-v2; M11 had the same areas on `::after`): each tag button is 16 px of text
  in a 22 px chip, so its `::before` reaches past the chip, from inside its 1 px border. Fine pointers:
  4 px past the border on every side (half the 8 px gap), 30 px tall, so neighbors' areas meet and never
  overlap. Coarse pointers: 11 px above and below, 44 px tall, and the rows of wrapped tags sit 22 px apart
  (8 elsewhere) so stacked areas meet too. Across, the area is the chip plus 4 px a side, and on coarse
  pointers a chip is at least 36 px wide with its name centered (8.48), so every area is at least 44 px
  wide: C's chip goes from 27 to 36 px on touch and is unchanged with a mouse. No two areas overlap.
  Below 768 on touch the links are 4 px under the tags (Phone layout), so the same 44 px reach 18 px above the chip, where
  there's only text, and 4 below it: a tag never covers a link, and wrapped rows still meet without overlapping.
- Interactions (M9b, 8.15): hover or keyboard focus inside plays a sequence within ~300 ms: lift,
  accent ring, glare and a 4% image zoom at 0; the title grows 4% and shimmers at 60 ms; the tags lift 40 ms apart from 160 ms, and each metric icon makes its own small move from
  160 ms, 40 ms apart (M10a, 8.15 C14). A fine pointer also tilts the card (6° at most) and
  pulls the links a few px. Each link fills with its brand color and nudges its arrow on its own
  hover or focus. Touch: a .97 press (.98 until polish 2h). The article itself never moves (the surface inside does), so
  the hover target is steady and the M4/M9 4 px strip under the card is gone. Until M9b: border →
  `border-strong`, `surface` → `surface-hover`, title → accent and a 2 px lift.
- Tech to projects (8.19): a tech tile or a featured card's tag opens the All projects overlay with that
  technology first, and closing it leaves the page exactly where it was (Projects section milestone). From M9d
  to polish 2e they reordered this section's grid (8.33).
  Until M9d (8.17): chips and tags hid the other cards, with a view transition. Cards rise into place
  as they scroll in, 60 ms apart.

**5. Tech stack** (site 2's static idea, compact chips; Aarush's call after the M6 preview)
- Purpose: skills at a glance, in groups Aarush manages in Pages CMS (polish 2n): Languages / Frameworks /
  Developer Tools to start, Frameworks covering libraries of every kind, ML and data included. As one
  compact block. (M10b: four fixed categories, Languages / Frontend / Backend / Tools; M6: Languages /
  Frameworks / Tools.)
- Content: eyebrow "Tools I use" + `h2` · per group, a small `h3` (`small`, subtle) and a wrapping
  list of chips. Data (M10b): one YAML file per technology in `src/content/technologies/` (name,
  descriptor, group, icon override, visible, order; it was `src/data/tech.ts`). Groups (polish 2n, 8.45):
  one file each in `src/content/tech-groups/` (name, a CMS-only description, order, visible); a
  technology's `group` is a reference to one, by file name. Visible groups by `order`, then name; in each,
  its visible chips by `order` (lower first), ties by name; a group with no visible chips is left out. A
  hidden group hides its chips here only: projects still tag those technologies. The `h3` is the group's
  name; its id comes from the group's file (`stack-developer-tools`), so it's unique and safe whatever the
  name. Until polish 2n: a fixed category per technology, in Sections' `stack.categoryOrder`. No
  descriptors on the chips: the field is kept with the entry (Aarush's pick in M10b). Chips added in the
  CMS wrap onto the next row when a row is full.
- Chip: faux frost (M9a, 8.8; it was a `surface` fill), 1 px `--color-border` border, `radius-md`,
  padding 6 × 10, gap 8, 34 px tall:
  logo 20 × 20, then the name (`small`, muted).
- Logos (M10b): found by name at build time in the `devicon` package (MIT; full color, "original"
  first, then "plain" and the wordmarks) and then `simple-icons` (CC0; one-color paths filled with the
  brand color), matching slugs, alternative names, titles, aliases and near spellings (`src/lib/tech-icons.ts`;
  Aarush's pick: Devicon first, so the chips keep M6's full-color look). An icon override wins (a
  Simple Icons slug, or `devicon:<name>`; Spring Boot uses `devicon:spring`). No match: a neutral
  code glyph in `text-subtle` and a build warning. `npm run icons:check` lists every technology's
  logo. Until M10b: Devicon 2.17.0 files vendored in `src/assets/tech/`. Logos are inlined with
  gradient ids prefixed per logo (Python's and Astro's both use `id="a"`); an SVG with `<script>`,
  `<style>` or `<foreignObject>` shows the glyph instead, with a warning. Decorative, `aria-hidden`: the name is the text. A logo too dark for the
  chip (rule in 2.2) sits on a 20 px white plate (`radius-sm`) at 14 px.
- Layout: chips wrap with an 8 px gap. Heading → chips 8; groups 16 apart, so the groups read as one
  section. Phones (<640, polish 2m, 2.5): rows 12 apart, heading → chips 12, groups 24 apart, the first
  group 24 under the h2. From 1024 the groups sit beside the section's title (2.6) in 704 px, where
  today's Languages (nine chips) and Frameworks (six) take two rows. At 768 Frameworks is one row; it wraps to two
  at 390 and 640-767 and three at 320-360 (polish 2n, 8.45).
- Interactions (8.19): a chip that a visible project uses opens the All projects overlay filtered by it
  (`#all-projects?tech=<slug>`); closing it comes back to the chip (Projects section milestone; until
  then it reordered the Projects grid). Since polish 2b it's a `<button type="button">` (no `href`, no `title`, so
  no link preview and no tooltip on hover); the HTML has a plain link to `/projects/` that the script swaps for the
  button on load,
  so it still works without JS. Only those chips get a hover and focus state, and a pointer cursor: the border takes the section's cyan (70% into the
  border) and the name turns `text`, at the in/out timing, with the `.97` press (polish 2h) and a 44 px hit
  area. Below 768 (the mobile layout, mostly touch, where hover can't show which chips link; Aarush's
  call) linked chips also carry the link arrow at rest: `arrow-up-right`, 12 px, `text-subtle`, 2 px
  after the name, with the chip's right padding 8 px instead of 10 (the glyph's own side bearing
  makes up the rest); it nudges on focus like every link arrow (8.10). From 768 there's no arrow. In M9d,
  with five projects linking most chips, it wrapped Frameworks onto a third row at 390 and a second at
  640-767 (+42 px); rows now depend on which chips link. The others stay static, with no hover, since a hover would say they're clickable (Astro,
  Tailwind CSS and Git today: this site's own stack, used by no project yet). No marquee. Until M9d:
  no chip was a link, so none had a hover and nothing in the section was focusable.
- Polish/elements tried a project count on every linked chip ("React · 2") in place of the arrow; Aarush
  went back to the arrow on phones and nothing from 768 after the preview.
- Superseded (M6 first build, before the preview): site 2's 78 px cards with a 56 px tinted tile and a
  2-4 word descriptor, in 3/2/2 columns.

**6. GitHub activity** (site 1, rebuilt; M7)
- Purpose: evidence of steady work.
- Content (listed by kind; the page order since fix/activity-mobile is calendar, legend, total, Updated, View
  profile): eyebrow "On GitHub" + `h2` "Activity" · contribution calendar · "N contributions in the
  last year" (`small`, muted; a visually hidden ", most active in <Month YYYY>" follows) · Less→More
  legend (`caption` subtle, the five level colors, `aria-hidden`) · "View profile ↗", a GitHub
  SocialLink (M9: the icon fills green from the bottom and the label turns green, 5.94:1) ·
  "Updated October 4, 2026" (M10; `caption` subtle, 6.70:1): the UTC day of github.json's `fetchedAt`
  in a `<time>` carrying the full timestamp. Shown with the calendar only. A build that falls back to
  the seed shows the seed's own date. Below 768, where the calendar is cropped, it goes on " · last 26
  weeks shown" (22 below 368; M11), the phrase kept whole, so the year's total doesn't read as the
  six months on screen.
- Layout: from 1024 beside the section's title (2.6). Cells 10 px + 3 px gap (across, the gap stretches from
  2 px, 2.5), radius 2 (`radius-xs`), one column per week, Sunday on top, colored
  `--color-gh-0` … `--color-gh-4`. ≥768: the whole year, 53 weeks (634 px at least; 54 if GitHub sends 54).
  <768: the latest 26 weeks (335 px). <368: the latest 22 (283 px), because 26 weeks need a 367 px
  viewport and 360 px phones would scroll sideways. Cropping always drops the oldest weeks ("right-
  aligned" in the M1 spec); the calendar itself stays left-aligned with the heading. Month labels
  (`caption` subtle) sit above the first column whose Sunday is in that month, plus one on the first
  column of a cropped view; a label needs 3 columns before the next and isn't drawn in the last one.
- Under the calendar (fix/activity-mobile, fix/activity-gap):
  - Below 768 (phones and 640-767), each on its own line: the Less-More key, right-aligned so it ends on the
    calendar's right edge, 8 px under the cells (it belongs to the graph, as on GitHub); the total (`small`,
    muted) 8 px under the key; "Updated …" (`caption`, subtle) 4 px under it; "View profile ↗" with its icon
    on the column's edge (pulled 12 px left), its text 16-18 px under "Updated" (its 44 px box reaches 12 px
    above the text). Measured at 320, 360, 390, 430, 640 and 767: the same order and gaps at each (cells →
    key 8, key → total 7, total → Updated 6, Updated → link text 18 px).
  - From 768, one row under the cells: the total, "View profile ↗" 40 px after it (its icon; the grid's 28 px
    gap and the link's 12 px padding; 16, then 32 px in earlier versions, widened at Aarush's request) on the
    shared baseline, and the key at the row's right end, on the calendar's right edge; "Updated" under the
    row. The 44 px row puts the total's text 11 px under the cells (no margin). A three-column grid (`auto
    auto 1fr`) places them, so the DOM order (key, which screen readers skip; total, Updated, link) is the
    same at every width. Measured at 768, 1024 and 1440. (fix/activity-mobile first put the key on its own
    line under the cells at every width, which left the total 35 px under them; Aarush asked for less.)
  - No horizontal scroll from 320 to 1920. Until then it was one wrapping row (total, link,
  key) whose wrap depended on the width: at 390 the total took a line and the link shared the next with
  the key, the link's text 23 px under the total; at 430 the link joined the total and the key dropped to
  a third line; from 640 all three shared one row, with "Updated" under it. Captures: `qa/activity/
  before-<w>.png` and `after-<w>.png`. Lighthouse 100 ×3, CLS 0.
- Interactions (M7): the calendar is an ARIA grid (week rows named "Week of March 1, 2026", day
  cells named "3 contributions on March 4, 2026") with one Tab stop, the newest day. Arrow keys move
  by day (up/down) and week (left/right), Home/End jump to the first/last day shown. Hovering,
  focusing, clicking or tapping a day shows its name as a tooltip (`::after`, surface fill, 1 px
  border, `radius-sm`, `caption` text) 6 px above the cell. It slides with the column's place in the
  view (left-aligned on the oldest column, right-aligned on the newest), so it never leaves the
  calendar. Hover: 1 px `text-subtle` outline; focus: the global ring at 1 px offset. With the pointer
  on the calendar only the hovered day's tooltip shows; Esc hides it until the next move (WCAG
  1.4.13). Without JS, hover and click still show tooltips. They appear instantly (M9 kept it: a
  fade would only delay the number).

**7. Contact** (site 1 footer CTA, ADAPT; M8)
- Purpose: make reaching out effortless.
- Content: eyebrow "Contact" + `h2` "Let's talk" · one short line (`body`, muted, `text-wrap:
  pretty`; Sections' contact text, wording TODO) · the CopyEmailButton · Resume (outline ResumeButton) ·
  GitHub and LinkedIn SocialLinks (M9: the hero's components, email first).
- Layout: left-aligned, from 1024 beside the section's title (2.6). ≥768: one row (but 1024-1037, where the 672 px
  beside the title are a few short, so the links wrap as at 640-767), pill then Resume, GitHub, LinkedIn (664 px; the pill's box
  always holds its grown size, so hovering never moves anything). Below 768 the links wrap under the
  pill as a group, GitHub and LinkedIn as icons (44 × 44) below 640, as in the hero. Every button is as wide as its text
  (Phone layout; the pill and Resume filled their rows below 640 until then). Visual order is DOM order. Phones (polish 2m,
  2.5): 16 px heading → line (26 px line height), 24 → pill, 16 → links.
- Interactions: the components' (3.3).

**8. Footer** (M8; M9's controls row removed in M9d)
- No contact controls (M9d, Aarush's call): Contact ("Let's talk") sits right above it with the email
  pill, Resume, GitHub and LinkedIn. M9 had repeated the hero's row here (Resume, GitHub and LinkedIn
  icons, the email pill).
- Content: "© <build year> Aarush Penmetsa · Built with Astro" (`small`, subtle; "Astro" links to
  astro.build) · a design-credits line (`caption`, subtle), **removed in polish 2l** (Aarush's call; from M8 to
  polish 2l it read "Design inspired by prasoon-mahawar.dev, andrijaweb.vercel.app and thegr8binil.me.", each
  linked). Settings' footer credits field stays and is empty, which drops the line; filling it brings it
  back (Settings' footer text and footer credits since M10b, with `[label](url)` links) ·
  decorative wordmark: the first name from Settings, "Aarush" (`display` weight, Manrope 800,
  `--color-surface-hover`, `aria-hidden`), as wide as the column (polish/footer-first-name; polish/elements
  showed the full name, "Aarush Penmetsa", at 81 px, and before that "Aarush" at the display size).
  No source link: the repo is private.
- Layout: a 1 px `border` rule at the top of the column, 24 px above the text (32 on phones, polish 2m);
  the section gap (56/40/64, 2.5) above it. The text lines are centered on the page at every width (`text-center` on their
  block, polish 2l: the column was already centered, its text started at the left edge) and balanced
  (`text-wrap: balance`), so a line that wraps splits into two even, centered halves (the © line stays on
  one line from 320 up; the credits, when filled, wrapped at 519 px and narrower; 8.43). The wordmark is
  centered too (`text-center` on its box, polish 2l round 2). The footer doesn't clip its overflow (the
  wordmark clips itself). The wordmark sits 32 px (40 at <640 since polish 2m, and at ≥768) below.
- Wordmark size and fade (polish/elements; first name only since polish/footer-first-name): it fills the
  column at every width, with no script. Its font size is `100cqw / em`, uncapped: the wrapper is a size
  container (`container: wordmark`), and `em` is the first name's width in em, summed at build time from a
  table of Manrope 800 advance widths (`src/data/wordmark-widths.ts`, per character the wider of Manrope and
  its Arial Bold fallback, which shows when the font is missing or late; kerning only narrows a word, so it's an upper bound:
  3.56 for "Aarush"). Measured (Chrome and WebKit): 98.3% of the column at every width, 283 px type in the
  1008 px column from 1056 (Wide layout), 202.4 px at 768 (box 162 px), 166.5 at 640, 100.7 at 390, 81 at 320; no horizontal scroll from 320
  to 1920. (Polish/elements showed the full name at 81.2 px from 768 and switched to "Aarush" at the 80 px
  display size below 458 px with a build-time container query; that switch is gone.) The box is 0.8em tall (line-height 1; capitals
  from 0.16em, baseline 0.88em) and a mask fades it: solid to 40% of the box (0.32em, just under the cap
  tops), transparent at its bottom, so the name fades into the page's end instead of being cut (until
  polish/elements: a hard crop at 0.66em, which read as a rendering bug). The box's height follows only the
  column's width, so the scroll height never changes as it fades in or as fonts load. Its entrance still
  only fades (8.39), and the wrapper (`overflow-y: clip`) still keeps anything from adding scroll height
  (polish 2b3, 8.31). The body is a full-height (`min-height: 100svh`) flex column with a growing
  `main`, so on a short page (404) the wordmark still sits on the bottom edge.
- The wordmark is a `::before` reading `data-wordmark`: decoration (WCAG 1.4.3 exempts it), and
  with no text node Lighthouse's contrast audit doesn't flag its 1.19:1.
- Inline links share the text color, so they're underlined (`border-strong`, 3 px offset); hover →
  link-hover on text and underline, 150 ms.

**9. SEO, icons and link previews** (M8)
- `site` is `https://www.aarushpenmetsa.com` (the apex 308-redirects to www on Vercel).
- Every page: title, description, `theme-color` (the page's color in the theme that's on, 8.58), Open Graph (type, site name, locale, title,
  description, url, image + type/size/alt) and Twitter (`summary_large_image`, title, description,
  image + alt). Indexable pages get a canonical URL and og:url; `noindex` pages (404, /styleguide until M11,
  /preview/) drop both.
- Home: Person JSON-LD (name, job title, URL, GitHub and LinkedIn as `sameAs`; since M10b the bio,
  which the page doesn't show, as its description).
- `/robots.txt` (endpoint): allow all, sitemap URL from `site`. `@astrojs/sitemap` listed `/` only in M8;
  /styleguide and /preview/ are filtered out and the 404 is left out by the integration. M11: the
  sitemap lists `/` and `/projects/` (M9e's no-JS page; internal links to it end in a slash, like its
  canonical), /styleguide is deleted, and a `VERCEL_ENV=production` build has three pages (`/`,
  `/projects/`, the 404) with every canonical, og:url, og:image, twitter:image, the Person JSON-LD url
  and robots.txt's sitemap on `https://www.aarushpenmetsa.com`.
- Icons: an "AP" monogram drawn as paths on a 64 px grid (cap height 28, stems 6.5), `text` on a
  `bg` tile with radius 14, over a 4.5 px bar in the brand gradient (accent → accent-2 → accent-3
  since M9a). The icon links carry `?v=<hash>` so a cached icon is replaced. `src/lib/favicon.ts` builds it from the tokens and build-time endpoints emit
  `/favicon.svg`, `/favicon.ico` (16/32/48 PNG entries) and a full-bleed 180 px
  `/apple-touch-icon.png`.
- OG image (M10b): Settings' link preview image, cropped to 1200 × 630 at build time (PNG stays PNG,
  anything else becomes JPG) with its alt text (default "<name>, <role line>. <one-liner>"). The default
  is `src/assets/media/site/og.png` (it was `public/og.png`), a screenshot of `/preview/og` (dev and preview builds
  only, noindex): the hero's location line (pin + Virginia, 24 px), name (96 px), role line (40), one-liner (30, muted),
  the domain bottom left, the monogram bottom right, a 6 px gradient rule on top and the 64 px grid
  fading in from the right. Regenerate it when the name, location or one-liner changes (steps in
  `src/previews/og.astro`).

**10. 404** (M8)
- Header, then the hero's type over the hero's own grid (`grid-backdrop`, 4.2), centered in the space above the footer: eyebrow
  "Error 404", `h1` "Page not found", one `lead` line, [Back to home] (primary) and [See projects]
  (secondary, `/#projects`; left out while the Projects section is hidden, M10b), then the footer.
  `noindex`; Vercel serves it with a 404 status.

---

## 5. Wireframes

### 1440 (1056 column centered; 192 px margins not drawn)
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Aarush Penmetsa                      Experience  Projects  Stack  (Resume ↗) │ 64 sticky
├──────────────────────────────────────────────────────────────────────────────┤
│  ╭──────────────╮    Aarush Penmetsa          (85.6 px, fills the column)    │
│  │              │    Software Engineer · UVA '28   ⌖ Virginia                │
│  │      ◯       │    One-liner in lead 18/28, muted, max 65ch .........      │
│  │              │    ...........                                             │
│  ╰──────────────╯    [ Resume ↗ ]  ◯ GitHub ↗  ◯ LinkedIn ↗  [ ✉ email ]     │
│  (240 x 256)         (faint static grid, fades out)                          │
├──────────────────────────────────────────────────────────────────────────────┤
│  Background          ◉ Role (h3)                      Sep 2025 – Present     │
│  Experience &        ┆ Org · City, ST                                        │
│  Education           ┆   • Impact bullet with a number                       │
│                      ◉ Role (h3)                          May – Aug 2026     │
│  (240 px, then 64      Org · City, ST · bullets                              │
│  between columns)    ┌──────────────────────────────────────────────────┐    │ education tile
│                      │ Degree (TODO)                  Expected May 2028 │    │
│                      │ University of Virginia · Charlottesville, VA     │    │
│                      │ Relevant coursework: ...                         │    │
│                      └──────────────────────────────────────────────────┘    │
├──────────────────────────────────────────────────────────────────────────────┤
│  Featured            ┌─────────────────────────────────────────────────────┐ │
│  Projects            │ ┌─ image 16:10 ───────┐  Title (h3 20/28)          │ │ 704 px cards,
│                      │ │ 320 px, accent frame│  Role                      │ │ 24 px apart
│                      │ │                     │  What it is and why.       │ │
│                      │ └─────────────────────┘  ● 120 users               │ │
│                      │ [ts] [react] [postgres]  GitHub ↗   Live demo ↗    │ │
│                      └─────────────────────────────────────────────────────┘ │
│                      ┌ ... the other featured projects, stacked ───────────┐ │
│                      (View all projects) (All repos on GitHub ↗)             │
├──────────────────────────────────────────────────────────────────────────────┤
│  Tools I use         Languages                                               │
│  Tech stack          [▣ Python] [▣ TypeScript] [▣ Java]                      │ 34 px chips, wrap
│                      Frameworks                                              │
│                      [▣ React] [▣ Astro] [▣ Tailwind CSS] [▣ FastAPI]        │
│                      [▣ Spring Boot] [▣ PyTorch]                             │
│                      Developer Tools                                         │
│                      [▣ Git] [▣ Docker] [▣ PostgreSQL]                       │
├──────────────────────────────────────────────────────────────────────────────┤
│  On GitHub            Oct Nov Dec Jan Feb Mar Apr May Jun Jul Aug Sep        │
│  Activity            ▪▪▫▪▪▪▫▫▪▪▪▪▪▫▪▪▪▪▪▪▫▪▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▪▪▫▪▪▪▪   │ 7 rows × 53
│                      N contributions · View profile ↗    Less ▫▪▪▪▪ More     │
├──────────────────────────────────────────────────────────────────────────────┤
│  Contact             One short line.                                         │
│  Let's talk          [ ✉ email ]   (Resume ↗)  ◯ GitHub ↗  ◯ LinkedIn ↗      │
├──────────────────────────────────────────────────────────────────────────────┤
│                   © 2026 Aarush Penmetsa · Built with Astro                   │
│         A A R U S H  (first name, as wide as the column, decorative)          │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 390 (16 px gutters, 358 px content)
```
┌──────────────────────────────────┐
│ Aarush Penmetsa           [Menu] │ 64 sticky
├──────────────────────────────────┤
│ ╭────╮                           │
│ │ ◯  │               (photo 112) │
│ ╰────╯                           │
│ Aarush Penmetsa          (h1 36) │
│ Software Engineer · UVA '28  ⌖ … │ ⌖ Virginia
│ One-liner, lead 18/28, muted,    │
│ wraps to 2-3 lines.              │
│ [ Resume ↗ ]  ◯   ◯              │ 44 px tall; GitHub, LinkedIn icons
│ [ ✉ penmetsa.aarush@gmail.com ]  │ email pill, as wide as its text
├──────────────────────────────────┤
│ Background                       │
│ Experience & Education           │
│ ◉  Org (bold)                    │ 40 px logo
│    City, ST                      │
│ Role (h3)                        │
│ Sep 2025 – Present               │
│ • Impact bullet, full width      │
│ ━━━━────────── ─ ─  ·            │ line, fading out
│ ◉  Org ... Role (h3) ...         │
│ ┌──────────────────────────────┐ │ education tile
│ │ Degree (h3)                  │ │
│ │ Expected May 2028            │ │
│ │ ◉  University of Virginia    │ │ 40 px logo
│ │    Charlottesville, VA       │ │
│ │ ──────────────────────────── │ │
│ │ Relevant coursework          │ │
│ │ One course                   │ │ one a line
│ │ Another course               │ │
│ └──────────────────────────────┘ │
├──────────────────────────────────┤
│ Featured                         │
│ Projects              (h2 20/28) │
│ ┌──────────────────────────────┐ │
│ │ [ image 16:10  358×224 ]     │ │
│ │ Title (h3 18/28)             │ │
│ │ What and why.                │ │
│ │ ● 120 users  ↗ 40% faster    │ │
│ │ [ts] [react]                 │ │
│ │ GitHub ↗  Live demo ↗        │ │
│ └──────────────────────────────┘ │
│ ┌ ... the others, stacked ─────┐ │
│ (View all projects)              │ beside each other where both fit
│ (All repos on GitHub ↗)          │
├──────────────────────────────────┤
│ Tech stack                       │
│ Languages                        │
│ [▣ Python] [▣ TypeScript] [▣ Java]│
│ Frameworks                       │
│ [▣ React] [▣ Astro] [▣ Tailwind] │
│ [▣ FastAPI] [▣ Spring] … (wrap)  │
│ Developer Tools                  │
│ [▣ Git] [▣ Docker] [▣ PostgreSQL]│
├──────────────────────────────────┤
│ Activity                         │
│  Apr  May  Jun  Jul  Aug  Sep    │
│ ▪▪▫▪▪▪▫▫▪▪▪▪▪▫▪▪▪▪▪▪▫▪▪▪▪▪ (26w) │
│ N contributions in the last year │
│ Less ▫▪▪▪▪ More                  │
├──────────────────────────────────┤
│ Let's talk                       │
│ One short line, wraps.           │
│ [ ✉ penmetsa.aarush@gmail.com ]  │
│ ( Resume ↗ )  ◯   ◯              │ outline Resume, GitHub, LinkedIn
├──────────────────────────────────┤
│ © 2026 Aarush Penmetsa · Built … │ footer (no controls since M9d; centered, polish 2l)
│      AARUSH (80px, cropped)      │ wordmark centered (polish 2l)
└──────────────────────────────────┘

Menu open (<dialog>, full screen):
┌──────────────────────────────────┐
│ Aarush Penmetsa              [✕] │
│                                  │
│ 01  Experience      (menu 40/44) │
│ 02  Projects                     │
│ 03  Stack                        │
│ ──────────────────────────────── │
│ Resume ↗   ◯   ◯                 │
│ [ ✉ penmetsa.aarush@gmail.com ]  │ CopyEmailButton (M9)
└──────────────────────────────────┘
```

---

## 6. GitHub integration plan

**What site 1 does (measured):** a client-side `fetch` to the third-party
`https://github-contributions-api.jogruber.de/v4/<user>?y=last`, which returns
`{ total: { lastYear }, contributions: [{ date, count, level 0-4 }] }` (369 days). It renders an
SVG calendar of square 11 px cells in 5 gray opacity levels (.05/.2/.4/.6/.8), month labels, a
total line, a Less/More legend and per-day hover tooltips. No pinned repos, no stats.

**What we build:** the same feature, with official data at build time.
- `scripts/fetch-github.mjs` (Node, native `fetch`, no new packages), run by an npm `prebuild`
  script and by `npm run github` for manual refreshes.
- GitHub GraphQL API with `GITHUB_TOKEN` from the environment (classic token with no scopes, or
  fine-grained with public read-only access). It's never a `PUBLIC_` variable and never reaches
  the browser:
  ```graphql
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes { ... on Repository { name description url stargazerCount primaryLanguage { name } } }
      }
    }
  }
  ```
  `contributionLevel` (`NONE`, `FIRST_QUARTILE` … `FOURTH_QUARTILE`) maps to 0-4. The login is
  Settings' GitHub username (M10b; it was a constant in the script).
- Project stars (M10b): a second request with one `repository(owner, name) { stargazerCount }` field
  per project whose GitHub URL is a repo and whose "Show GitHub stars" is on
  (`src/lib/github-repo.ts` parses the URL). A repo GitHub can't read (renamed, private, deleted)
  keeps its count from the last good file, with a warning.
- Output `src/data/github.json`:
  `{ fetchedAt, login, total, weeks: [[{ date, count, level }]], pinned: [{ name, description, url,
  stars, language }], stars: { "owner/repo": count } }`, one day per line (`stars` since M10b; the
  seed has none, so without a token Vercel builds show no stars). It's validated before writing: 52-54 weeks of consecutive
  days, every week but the first starting on Sunday, whole counts, levels 0-4, the right login.
  Pinned repos are fetched (up to 6) but not shown: site 1 has none (M7; the profile has 0 today).
- Failure handling, so it never fails the build: no token, network error, 15 s timeout, non-200,
  GraphQL errors or data that doesn't validate all log a `[github] warning:` and exit 0. It keeps the
  existing `github.json` if that validates; otherwise it copies `src/data/github.seed.json` (a real
  snapshot, committed in M7). `github.json` is git-ignored, so on Vercel the fallback is the seed. If
  neither file exists the section renders without the calendar (just "View profile"). The page loads
  `github.json`, or the seed when the script hasn't run yet (a dev server or `astro check` on a fresh
  clone). Data for a login other than Settings' GitHub username is left out with a build warning (M10b,
  since the username is now a CMS field; until then it failed the build).
- Rendering: src/lib/github.ts builds the columns, labels and summary at build time;
  src/components/Activity/ renders them as static HTML (4.6). The only script is the grid's arrow-key
  navigation (~40 lines).
- Secrets: `.env` locally (git-ignored; `.env.example` lists the variable); Vercel env var
  `GITHUB_TOKEN` for Production and Preview. A real environment variable wins over `.env`, so
  `GITHUB_TOKEN= npm run build` forces the fallback.
- Freshness (M10): `.github/workflows/refresh-github-data.yml` runs daily at 10:17 UTC (and from
  the Actions tab, `workflow_dispatch`) and POSTs to the Vercel deploy hook in the repo secret
  `VERCEL_DEPLOY_HOOK` (`curl -fsS -X POST`), so Vercel rebuilds main and prebuild refetches the
  calendar and the star counts. Token permissions are `contents: read`; there's no checkout. The URL
  reaches the shell only through `env` and is never printed. The Activity section's "Updated" line
  shows the date of the data it was built with.
- Differences from site 1, on purpose: no third-party API, no client-side fetch, violet levels
  instead of gray, a 26-week view on phones (22 below 368 px) instead of a clipped full year, and
  tooltips that work from the keyboard and on touch.

---

## 7. Hireability checklist
(Same list as docs/BRIEF.md; QA checks every milestone against it.)
1. In 5 seconds a visitor knows who I am and what I build (name, role, one-liner above the fold
   at 390 and 1440). Polish 1 removed the "open to internships" status line (Aarush's call).
2. Projects are one click from the nav; on the page they follow Experience & Education.
3. The resume opens in one click: from anywhere with the sticky header, and on phones from the hero, the open menu and
   Contact.
4. 3-4 finished projects, not many half-done ones. Each says what it is and why, my role, the
   stack, and an outcome with a number where possible.
5. Every project has a working GitHub link and live demo, or one line saying why not. Links are
   checked before each launch.
6. Skills are backed by evidence: every listed technology appears in a project or role.
7. Experience and education scan in an F-pattern: bold title, org, dates, then 1-2 impact bullets.
8. GitHub activity and the pinned repos on my profile match the projects on the page.
9. Fast and solid on a phone: Lighthouse mobile ≥ 95, no layout shift, 44 px tap targets, no
   horizontal scroll.
10. No filler: every sentence earns its place, and contact (copy email, LinkedIn) is one click away.

### Sources
- NACE, "The High-Impact Skills College Students Should Showcase on Their Resumes" (Job Outlook
  2026 Spring Update), Apr 2026: employers want examples, not lists of skills; internship
  experience is the tie-breaker.
  https://www.naceweb.org/about-us/press/2026/the-high-impact-skills-college-students-should-showcase-on-their-resumes
- Ladders, recruiter eye-tracking study update (2018): 7.4-second initial scan, F/E-pattern
  layouts, clear headers, summary at the top.
  https://www.prnewswire.com/news-releases/ladders-updates-popular-recruiter-eye-tracking-study-with-new-key-insights-on-how-job-seekers-can-improve-their-resumes-300744217.html
- Underdog.io, "What Hiring Managers Look for on GitHub" (Jun 2026): ~30-second scan, 4 polished
  pinned projects over 6 random ones, live demo links, finished over ambitious.
  https://underdog.io/blog/what-hiring-managers-look-for-on-github
- Arc.dev (Simon Barker), "12 Common Mistakes Keeping You From Landing Your First Developer Job"
  (Apr 2024): show working, complete demos as evidence you can build.
  https://arc.dev/talent-blog/mistakes-applying-first-developer-job/

---

## 8. Color and motion system (M9a)

One palette and one motion vocabulary for the whole site, in the spirit of site 3. 9b's interactive
projects section builds on it (filter chips reuse the color wave, card tilt and magnetic links reuse
the pointer loop). Everything here is a token in `src/styles/tokens.css`. Proposed 2026-10-02 with a
throwaway preview (`qa/palette-preview.html`); Aarush OK'd the defaults the same day.

### 8.1 Site 3, re-measured (WebKit 26.6, Playwright, 2026-10-02)
`qa/m9a/site3-palette.mjs` and `site3-gradients.mjs`, 1440 and 390, every element and pseudo-element
through `getComputedStyle`; output and stitched captures in `reference/thegr8binil/` (git-ignored).
- Custom colors (`:root`), unchanged since 2026-10-01: `--background #0e100f`, `--bgcard #191917`,
  `--bline #323228`, `--primarytext #ffffe3`, `--sectext #d1d1d1`, `--placeholder #454533`,
  `--accentv #a374ff`, `--accentb #18a0fb`, `--accentc #17f1d1`, `--accenty #ffd074`,
  `--accentp #ee46d3`, `--bgreen #0ae448`, `--bblue #00bad5`, `--bviolet #9d95ff`, `--bpink #fec5fb`,
  `--borange #ff8709`, `--green #37c713`. The rest is Tailwind's default palette, unused.
- Text colors by count (1440): cream 112, violet 48, muted 23, yellow 14, cyan 13, `#00bad5` 5,
  orange 4, light pink 3, blue 2, pink 2. Section headings each take a different accent (green,
  yellow, orange, violet): site 3 spreads its accents across the page.
- Borders: one color, `#323228` (1448 elements). Surfaces: `#191917`; header `#0e100f` at 80% +
  `blur(12px)`.
- Hero grid: 64 px cells, 0.5 px `#323228` edges at 40% opacity with a 40 px inset `#0e100f` shadow,
  masked by `radial-gradient(at 50% 0%, black 20%, transparent 75%)`.
- Glows: `0 25px 50px -12px #a374ff` under its timeline dots; no gradient text, no styled
  `::selection`, scrollbar or `theme-color`.

### 8.2 Inventory of our colors before 9a (audit)
| Where | Before | 9a |
|---|---|---|
| Tokens (`tokens.css`) | 22 colors, 3 of them unused or one-off (`highlight-pink` only on /styleguide) | Section 8.3; names now say the role |
| Raw hex outside tokens.css | Only the placeholder images `src/assets/projects/project-1..4.svg` and `public/placeholders/avatar.svg` (neutral `#191917 #22221f #6b6b5a #9a9a8b`) | Documented exception: an `<img>` can't read CSS variables; real images replace them. Devicon logos keep their own colors (2.2) |
| Gradients | Progress bar, favicon bar, OG rule: accent → cyan → yellow. Resume strip: accent \| cream (hard stop). Hero grid | Brand gradient accent → accent-2 → accent-3 (8.4); hero grid replaced by the page grid (8.6; M9b gave the hero its own grid back) |
| SVG fills | `currentColor` everywhere (ui/Icon); favicon from tokens | Unchanged |
| Focus ring | 2 px accent, 2 px offset | Unchanged (5.32:1 on the brightest background then; 5.80 now, a wash's peak under the cursor window, 8.7) |
| `::selection` | accent bg, `on-cta` text | Unchanged |
| Scrollbar, caret | Browser default (dark) | Palette (8.4) |
| `theme-color` | `bg` via `color('bg')` | Unchanged |
| Favicon, OG image | Built from tokens; gradient bar in accent → cyan → yellow | Brand gradient; og.png regenerated |
| Loading / progress bar | The 3 px scroll-progress bar (there is no loading bar) | Brand gradient (removed in Wide layout) |
| Effects duplicated between link components | "Hover or focus" state blocks repeated in ResumeButton, SocialLink and CopyEmailButton; `motion-safe:active:scale-98` ×4; `transition-colors duration-fast ease-standard hover:text-link-hover` repeated in Header, MobileMenu and Footer; the arrow nudge lives only in ProjectCard (card-level, 4 px right); hover gating mixes `(hover:hover) and (pointer:fine)` and plain `hover:` | One `interact:` variant; `ui-timing`, `ui-link` and `press` utilities; shared `--io-*` in/out timing on every link and button; one arrow rule (8.10) |
| Reduced motion | The global rule covers every CSS effect; ScrollReveal skips itself; nothing bypasses it | Same, plus every 9a effect has its own fallback (8.5) |
| `will-change` | ResumeButton keeps `will-change: transform` permanently (the M9 pill-shape fix) | Kept as the one exception to "only while interacting" (Aarush, M9a) |

### 8.3 Palette
The dark theme's. The light theme gives the same tokens other values (8.58); tokens not listed there are the same in both.

| Token | Value | Source | Use |
|---|---|---|---|
| `--color-bg` | `#000000` | M9c (site 3's `#0e100f` before). Fuller page tried a softer `#0d0c12` and went back: Aarush wanted it darker | Page, with faint washes at its edges (8.6) |
| `--color-surface` | `#191917` | site 3 `--bgcard` | Cards |
| `--color-surface-hover` | `#22221f` | derived | Card hover (unchanged) |
| `--color-border` | `#323228` | site 3 `--bline` | Dividers, the hero grid and the cursor window's faint lines (unchanged) |
| `--color-border-strong` | `#6b6b5a` | derived, ≥3:1 | Control outlines (unchanged) |
| `--color-border-card` | `#2e2e2e` | polish 2k, neutral | The project cards' resting outline, featured and All projects (8.8, 8.41), mixed with 45% of the card's own color: 1.55:1 on `bg` by itself, decorative (the card isn't a control) |
| `--color-text` | `#ffffe3` | site 3 `--primarytext` | Unchanged |
| `--color-text-muted` | `#d2d2c8` | site 3 `--sectext` `#d1d1d1`, warmed (color system), OKLCH .861/.014/107 | Body copy, leads (metric text too, until the card text tiers made it `text-subtle`, 8.4). The page's most-used text color was the one cool neutral between the cream text and the olive neutrals (subtle, borders, all h 107); it now has their hue at a low chroma, at `#d1d1d1`'s OKLCH lightness, so every ratio moved by under 0.05 |
| `--color-text-subtle` | `#9a9a8b` | derived (site 3's `#454533` fails) | Unchanged |
| `--color-accent` | `#a884ff` | Fuller page (`#a374ff`), site 3 `--accentv` | The main accent: active nav, focus ring, sweeps, strokes, GitHub levels, glow top left, Experience eyebrow (unchanged) |
| `--color-accent-2` | `#52a9fe` | Fuller page (`#18a0fb`), site 3 `--accentb` | Link hover, CTA fill (`--color-link-hover` and `--color-cta` become aliases of it), glow top right, Projects eyebrow, a wash |
| `--color-accent-3` | `#35dcab` | Fuller page (`#17f1d1`), site 3 `--accentc` | Glow bottom right, Stack eyebrow, the brand gradient's end (was `highlight-cyan`) |
| `--color-accent-4` | `#f35fc0` | Fuller page (`#ee46d3`), site 3 `--accentp` | Glow bottom left, Activity eyebrow (Contact's too until the color system), a wash (was `highlight-pink`, unused) |
| `--color-accent-5` | `#fda43a` (OKLCH .79/.16/66) | Fuller page (an alias of the amber preset since the color system; the preset keeps `#f9ad26`) | Contact's eyebrow and title. Amber because it's the one family the sections didn't have (violet, blue, aqua, pink) and is far from all four, and it sits after pink going down the page as the brand gradient's journey continues warm. Not in the brand gradient or the cursor glow |
| ~~`--color-metric`~~ | ~~`#ffd074`~~ | site 3 `--accenty` | Removed in the color system: nothing reads it. It was the project metrics' text and icons (M10a) and the impact number before. A fixed yellow on every card clashed with each card's own accent and made a result line the loudest text on the card; now the text is `text-subtle` (`text-muted` in the color system, until the card text tiers) and only the icon carries the card's accent |
| `--wash-violet`, `-blue`, `-aqua`, `-pink`, `-amber` | `accent`, `-2`, `-3`, `-4`, `-5` at 9, 9, 5.5, 7.5, 5.5% | Fuller page (10, 10, 6.5, 10, 7% in Background washes; 18, 18, 11, 15, 11% for a day: too colorful), both Aarush's exceptions to the locked colors | The page's edge washes (8.6), each at the alpha that gives it about the same brightness. To make the washes fainter or stronger, change these five |
| `--grid-scatter`; `--cell-1` to `-5`; `--cell-strength` | `#1a1a17`; the five accents; 9% | Fuller page | The grid patches and the margins' squares (8.6) |
| `--card-tint` | 8% | Fuller page | A project card's own color over its glass (8.8) |
| `--color-on-cta` | `#0e100f` | derived | Text on accent fills (unchanged) |
| `--color-status` | `#0ae448` | site 3 `--bgreen` | Status dot (unchanged; the dot went in polish 1; since M10a `--color-live` aliases it, and /styleguide, its other user, went in M11) |
| `--color-github` / `--color-linkedin` | `#2da44e` / `#0a66c2` | brands | SocialLink (unchanged) |
| `--color-uva-blue-light` | `#6c7eb1` | Jefferson Blue `#232d4b` lightened in OKLCH (L .60, C .08, h 269) | Education ring (hover or focus inside, color system), left end. Candidates: L .55 `#5e6fa1` (3.88:1), L .60 `#6c7eb1` (4.78:1), L .65 `#7b8dc1` (5.84:1). Replaces `--color-uva-blue` (UVA Cyan `#009fdf`) |
| `--color-uva-orange` | `#e57200` | Rotunda Orange, exact | Education ring (hover or focus inside, color system), right end |
| `--color-logo-light` | `#ffffff` | derived | Logo plates (unchanged) |
| `--color-live` | `var(--color-status)` (`#0ae448`) | M10a | The users metric's dot (8.23): 10.43:1 on a card at rest, 9.20 at the glare's peak (3:1 needed) |
| `--color-demo` | `#8cc3fc` | derived (M9b), OKLCH .80/.10/250 | Live demo fills on project cards (8.15) |
| `--color-project-<name>` (18) | violet, indigo, blue, sky, ice, cyan, teal, aqua, mint, lime, sunflower, amber, orange, coral, rose, pink, orchid, lavender (8.37) | M9b (orange: site 3 `--borange`; rose: between pink and orange in OKLCH); polish 2g added 12 colors and blue | Project card accents and shimmer colors (8.15, 8.37) |

Site 3 colors left out (M9a): orange `#ff8709` (sits next to UVA orange and the yellow; M9b brought it
back as one of the project accents only), `#9d95ff` (a second
purple), `#00bad5` (between blue and cyan), light pink `#fec5fb` (too light to be an accent on our
surfaces), the greens (status dot, GitHub and `--color-live` already mean "green").

### 8.4 Where the colors go
- **Brand gradient** `--gradient-brand`: accent → accent-2 → accent-3, interpolated in OKLCH. Used by
  the favicon bar and the OG image's top rule (and the scroll-progress bar until Wide layout). Yellow leaves the gradient
  so it only ever means "a number".
- **Section eyebrows, and since Fuller page each section's title and its number beside it (8.52),** follow the same journey down the page (each section sets `--section-accent`):
  Experience accent, Projects accent-2, Stack accent-3, Activity accent-4, Contact accent-5 (amber,
  color system; it shared Activity's pink before, so two sections in a row read as one), 404 accent.
  Every section owns one color. Every one is ≥4.59:1 on the brightest lit pixel (accent-4; amber 7.85).
  Inside Contact only the eyebrow reads `--section-accent` (no tags or rings there); its first-scroll
  entrance (8.39) is amber from the first frame.
- **Tags** (`ui/TagList`, projects; experience until polish 2j): border `color-mix(section accent 35%, border)`,
  text stays `text-subtle`. Decorative border.
- **Active states**: nav and menu active item, GitHub calendar, project title hover: accent.
- **Focus ring**: accent, unchanged. **`::selection`**: accent with `on-cta` text, unchanged.
- **Scrollbar**: `scrollbar-color: color-mix(accent 40%, border-strong) transparent` (Chrome,
  Firefox; Safari keeps its own). **Caret**: accent (no inputs today; future-proof).
- **Education tile**: one 1 px ring, `linear-gradient(in oklab to right, uva-blue-light,
  uva-orange)`, drawn as a masked pseudo-element (`mask-composite: exclude`) so the glass (8.8) can
  sit inside it; since polish 2a the glass's top-left glint is layered over it. Replaces M5's clip-path split. Straight, left to right (Aarush; the preview also showed 100°).
  Color system: the ring always on made education the loudest item in Experience, louder than the roles
  above it. At rest the tile's 1 px border is now `--color-border-card` (`#2e2e2e`, opaque), the project
  cards' edge, and the ring (`::before`, glint included) sits over it at opacity 0. On hover (fine
  pointer) or `:focus-within` it fades to 1 over `--dur-base` on `--ease-out`, and back over
  `--dur-base-out` on `--ease-in-out` (the cards' in/out pair). Opacity is the only thing that moves.
  Reduced motion zeroes the durations, so it swaps at once; touch never shows it. The tile has no
  focusable content today, so `:focus-within` is for when it does. The entrance's UVA sweep (8.39) ran
  over the neutral edge until polish/elements removed it. Measured (`qa/color-system/edu.mjs`): the resting ring
  reads `#2e2e2e` all round in Chrome and WebKit; hovered, the same pixels as before (`#7788b7` left,
  `#da7632` bottom right); in, opacity .62 at 49 ms and .95 by 132 ms; out, under .05 by 264 ms; one
  frame under reduced motion.
- **Project cards** (M9b, 8.15): each card's `accent` draws the frame around its image at rest (Wide layout, 4.4) and
  tints its glare, hover ring and tag borders;
  the links keep GitHub green and `--color-demo`. Since the color system the accent also colors the
  metrics' icons (the users dot stays `--color-live`); before, metrics were all `--color-metric` yellow.
  Card text tiers (polish/card-text, Aarush: the card read as too wordy): the color system left the
  summary and the metric text both `text-muted`, one block of gray. The metric text is now `text-subtle`,
  the role line's and link note's color, so the card reads title (cream), summary (muted), then the
  metrics and meta (subtle), with the accent icons marking each metric. Tried the other way, metrics in
  cream: they're the longest lines on the card and became its loudest text. Measured (`metrics.mjs`):
  metric text 6.46:1 at rest, 5.81 at worst under the hovered glare. Icons are `aria-hidden` (the label is read before the text) and the
  accents clear 3:1 (8.37); measured lowest 3.03 for RoomMate's image violet `#7d3cf3` under the hovered
  glare, 3.34 at rest (`qa/color-system/metrics.mjs`). (9a only moved
  them onto the renamed tokens.)
- **`theme-color`**: `bg`, unchanged. **Favicon and OG image**: rebuilt from tokens; og.png
  regenerated; icon links carry `?v=<hash>` so a cached icon is replaced.

### 8.5 Motion tokens
| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances, hover-in, every state moving toward "on" |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Reversals (hover-out), fills both ways (polish 2h: they accelerate and settle), background loops |
| `--ease-glide` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | The project image's zoom only, in and back (8.15 C8): follows the card's tilt (a .12 lerp per frame) |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Exits (polish 2h): something leaving the page (a removed filter chip and the copy hint hiding; the mobile menu's close until Phone layout). Not the All projects menu since Smooth entrances |
| `--ease-lift` | `cubic-bezier(0.33, 0, 0.67, 0.33)` | The All projects menu closing (8.21): a little slow, then steadily faster to the end (twice the average speed) |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | The phone menu (4.1), opening and closing: its panel, bars and links' move. Sets off at once, settles softly |
| `--ease-snap` | `linear(0, 0.07, 0.234, … 1.105, … 0.996, 1)` (25 stops, tokens.css) | A featured card between its poses (4.4): a soft spring, ~10% past and back. Falls back to `--ease-spring` |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Small pops only (polish 2h): a press released, the email's copy icon popping in, the overlay X's turn (via `--io-pop`). Overshoots ~10% |
| `--ease-bounce` | `linear(0, 0.232 2.5%, … 2.250 37.5%, … 1.005 97.5%, 1)` (41 stops, tokens.css) | The link arrows only (polish 2h, via `--io-bounce`): out to 2.25x the move (~4.5 px for 2 px), decelerating into a rounded peak at 38% of the time, then an S-curve back that slows into the rest. Two sine halves sampled every 2.5%. Without `linear()` (Safari < 17.2) it falls back to `--ease-spring` |
| `--dur-fast` / `--dur-fast-out` | 150 / 195 ms | Colors, arrows, icon pops, press, nav letters |
| `--dur-base` / `--dur-base-out` | 240 / 312 ms | Fades, the glass tint, the hero intro |
| `--dur-slow` / `--dur-slow-out` | 420 / 546 ms | Sweeps, fills, strokes, scroll reveal, menu links; the menu's panel and bars at 1.2x (504 ms) |
| `--stagger` | 40 ms | Menu links, email stroke start |
| `--stagger-intro` | 60 ms | Hero intro |
| `--stagger-card` | 60 ms | Project cards fading in on the first scroll (8.39) |
| `--stagger-tile` | 30 ms | Tech tiles fading in on the first scroll (8.39) |
| `--stagger-cap` | 140 ms (320 until Fuller page) | The longest a group of first-scroll entrances spreads its starts over (8.39); 0 under reduced motion |
| `--reveal-pace` / `--reveal-rise` | 1.2 / 16 px (2 / 28 until Fuller page) | The first-scroll entrances: how long (`--dur-slow` × pace, 0.5 s) and how far (8.39) |
| `--wave-step` | 20 ms | Nav hover preview, per letter (the color wave's step until polish 2c) |
| `--wave-sweep` | 250 ms | Nav color wave (polish 2c, 8.9): the front's time across the whole bar, first letter to last; one speed. Items it crosses light in passing |
| `--dur-shimmer` | 630 ms | Project title shimmer (M9c: 1.5 × `--dur-slow`, was `--dur-slow`) |
| `--dur-live-pulse` | 1600 ms | The users metric's dot (M10a, 8.23): one ring per 1.6 s while its card is hovered or focused |
| `--ease-sweep` | `cubic-bezier(0.37, 0, 0.63, 1)` | A sweep the eye should follow (the title shimmer, M9c): its middle runs at 1.6× the average speed, `--ease-in-out`'s at 2.9× |
| `--ease-entrance` | `cubic-bezier(0.45, 0, 0.2, 1)` | First-scroll entrances, fade and move (8.39): eases in, runs a third of the way through, lands slowly. Also the technology filter's glides, chip slides and grey, and the page coming back as All projects closes (8.21) |

`--dur-breathe` (8 s) and `--dur-drift-1/2/3` (66 / 78 / 88 s) went with the washes and the breathing
glow in M9c.

Rules:
- The "-out" partner is 1.3× the "in" duration. A component declares the out timing on its resting
  state and the in timing on its hovered/focused state, so the browser uses the in timing on the way
  in and the out timing on the way back (one exception: the image zoom keeps `--ease-glide` both ways). Components share it through `--t`/`--e` variables and an
  `interact:` variant (fine-pointer hover, or `:focus-visible`).
- Curves by role (polish 2h): hover-in `--ease-out`, hover-out `--ease-in-out` at the 1.3x -out duration;
  a press goes down on `--ease-out` and comes back on `--ease-spring`; fills (Resume sweep, the GitHub,
  LinkedIn and Live demo icon fills, the email border) `--ease-in-out` both ways; exits `--ease-in`. Web
  Animations read the same tokens. Pointer-follow effects (cursor glow, tilt, magnet) keep their lerp.
  Linear only where the time is the scroll (the parallax) and in the users dot's fade (8.23).
- `--dur-reveal`, `--ease-standard` and `--ease-out-soft` are retired.
- Nothing animates on its own (M9c removed the breathing glow and the wash drift). Even M10a's users dot,
  planned here as the one exception, pulses only while its card is hovered or focused (8.23).
  Everything moves because the visitor did something, or scrolled.
- Reduced motion: every duration and delay is 0.01 ms (global rule), no transform moves (no lift,
  nudge or rise), the cursor glow is **off**, and every state change is an instant swap.
- Only `transform` and `opacity` animate, plus: the grid glow's mask and color custom properties,
  the nav letters' `color`, the existing link fills (`clip-path`, `stroke-dashoffset`, link
  `color`), the project title's shimmer (`background-position`, M9b), the All projects X's `color`
  and its strokes' `stroke-dashoffset` (polish 2f, 8.35), the technology filter's grey (`filter`, 8.21), the All projects menu's close (`--exit`, a registered number in
  `translate`, `transform` and `clip-path`; `top` in WebKit) and its row's fades (two registered
  lengths in a mask), and a contribution day's `--day-scale` (polish 2j, 8.40: a registered
  number its tooltip divides back out; one element at a time), the phone menu's panel (`clip-path`, 4.1). `will-change` only while interacting (exceptions: 8.2, and pieces waiting for
  their entrance, 8.39). No layout shift.

### 8.6 Background (illuminated grid)
This is the dark theme. On cream (8.58) there are no washes, the grid is `--grid-hero` and `--grid-scatter`, the squares have brighter colors, and
the cursor window only shows slightly darker cream lines: no color in them and no fill.

`src/components/Background/Background.astro`, rendered by `Base.astro` on every page. The page is
`--color-bg`, black `#000000` (M9c), with faint washes at its edges (Background washes, Aarush; they replace
M9c's "no washes"). Still no breathing glow and no page grain. The layer holds the washes, the grid patches, the squares and the
cursor window: absolute, `inset: 0` over the whole body, `overflow: clip`,
`z-index: -1` inside an isolated body, `pointer-events: none`, so it can never cause horizontal
scroll.
1. **Hero grid** (M9b; not part of this layer): the strongest grid. Since Fuller page
   faint patches of it run down the page (4). The hero (and the 404) keeps its own pre-M9a grid, `grid-backdrop` in `global.css`: 64 px lines in
   `--color-border` (1.62:1 on black) over the column and its gutters, masked by
   `radial-gradient(ellipse 50% 50%)`. Its lines start at the column's center (rounded to a pixel)
   and at the hero's top, a multiple of 64 px. The `::before` sits at `z-index: -2` with no isolation,
   so it joins body's stacking context under this layer, and the cursor window paints over it. At
   rest it stays neutral.
2. **Cursor glow** (fine pointers only, `(hover: hover) and (pointer: fine)`): the only place the
   grid shows outside the hero (M9b).
   - A 500 px window (250 px radius; 700 px in M9a) in page coordinates, placed by `--mx`/`--my`
     through `transform`. Inside it: a soft fill and the 64 px grid, each lit line the glow color
     over a faint `--color-border` 22% line (the pixels 8.7 calls "lit: bold"), under a radial mask
     that's solid to 35% of the radius and then falls off along a smoothstep curve (.896 at 48%, .5 at
     67.5%, .104 at 87%) to nothing at the edge, so there's no rim.
   - The inner grid is counter-shifted, so its lines sit exactly on the grid positions (the column's
     center plus n·64 px, the page top plus n·64 px) at any scroll position. Those are the hero grid's
     lines, so inside the hero the window lights the hero's lines in the glow color.
   - When the pointer leaves the window it fades out over `--dur-slow-out` (`--ease-in-out`) and
     fades back in over `--dur-slow` (`--ease-out`) on return.
   - The window trails the pointer with a ~70 ms time constant (eased through the pointer loop),
     so position and color glide.
   - **Color (M9c).** A ramp in palette hue order: pink (accent-4), purple (accent), blue
     (accent-2), cyan (accent-3).
     - The script writes one number, `--glow-u` (0 = pink, 3 = cyan), from the window's eased
       center: `u = fold(3 · (x / viewport width + page y / viewport height) − 1.5)`.
     - `fold` is a triangle wave: the color runs up the ramp and back down instead of wrapping from
       cyan to pink, so it never jumps.
     - Three steps per screen, both across the viewport and down the page: a quarter screen of
       pointer movement, or of scrolling, is three quarters of a step (purple to almost blue).
       Scrolling alone moves it, because the page y changes.
     - The offset puts purple at the hero's center (half across, a third of a screen down), with
       pink toward the left and blue toward the right.
     - CSS mixes the two neighbors around `u` in OKLCH with three nested `color-mix()` weighted by
       `clamp()`. There's no hex in JS.
     - Moving up-right or down-left changes x and y in opposite directions, so the color barely
       moves along that diagonal: one ramp can't avoid it.
     - It replaces M9a's four corner colors mixed by `--px` (across the viewport) and `--py` (down
       the whole page). On a 7000 px page a screen of scrolling moved `--py` about 0.13, too little to
       see.
   - Lit-line intensity **strong** (decided after 9c, built in M11), alphas pink / purple / blue / cyan
     21 / 19.8 / 18.6 / 12.9%, each giving the same brightness: the brightest level at which every text
     color keeps 4.5:1 on a lit line pixel, the OKLCH mixes between neighbors included, on the pixels
     Chrome, Playwright's Chromium and WebKit actually draw (8.7). Lines read 1.40:1 against the page
     (bold 1.31, vivid 1.60). Soft fill unchanged, 2.8 / 2.5 / 2.4 / 1.6%. Until M11 **bold** (Aarush,
     M9a): 16.8 / 14.5 / 13.9 / 9.3%; balanced and vivid were 6.6-7.9% and 16.4-28.6%.
   - `will-change: transform` only while it's moving: set while the window eases toward the pointer,
     cleared 400 ms after it settles or when the pointer leaves.
3. **Washes** (Background washes): five `.bg-wash` pools under the cursor window, each section's accent, very faint. They break up
   the black and must never get in the way of reading.
   - Each is a circle, `clamp(30rem, 64vw, 68rem)` across, centered on the page's edge, on alternating sides, so the color is
     strongest at the edge and fades out toward the text (70% at a quarter of the radius, 30% at 55%, 8% at 80%).

     | Wash | Side | Center, down the page |
     |---|---|---|
     | violet (Experience) | right | 26rem, beside the hero at any page length |
     | blue (Projects) | left | 35% |
     | aqua (Tech stack) | right | 55% |
     | pink (Activity) | left | 75% |
     | amber (Contact) | right | 94% |

   - Below 1024, where the text reaches the edges and the pinned titles have a solid strip, the centers sit 16% of the page's
     width outside it, 7.5rem at least, so only the rim shows. (The pools stop shrinking at 750 px: with 16% alone a phone
     got twice a tablet's strength, and the strip's edge showed, 8.55.)
   - A page shorter than 110rem (the 404, /projects with a few projects) shows only violet and pink (`container-type: size` on `.bg`).
   - Strength: the five `--wash` tokens, and nothing else. Dark theme only: on cream they read as stains, so there are none (8.58).
   - Smoothness: the element is a flat `--wash`, and its mask is the falloff times `--wash-grain` (the film grain as alpha).
     The grain breaks up the stripes soft gradients show near black. The falloff is in the mask, not in a gradient of the
     color: Firefox rounds such a faint gradient to whole levels before the mask, which left rings (8.55).
   - They stand still on purpose (Aarush): a version that drifted with the scroll added slow frames, and at this strength nobody
     can see it move.
4. **Grid patches and squares** (Fuller page, Aarush), both themes. They fill the bare margins, and stand still.
   - `.bg-grid`: the hero's grid in the fainter `--grid-scatter`, on the same lines, through six soft radial patches on alternating sides (20rem from the
     top, then 27, 44, 62, 78 and 94% down the page).
   - `.bg-cells`: filled squares between those lines in the margins, `--cell-strength` of `--cell-1` to `-5`, a vertical gradient that puts each section's
     color beside it. They come from one SVG, 40 by 40 squares of 64 px, used as a mask.
   - The dark theme is quieter (Aarush: with all of it the page looked cluttered): four small patches at the page's edges, clear of the text and none below
     1024 px, 14 of the 52 squares, none touching, and everything fainter. The light theme has the full set.
   - Every square is whole and on the lines. Lines are at the column's center plus n·64 px, so the squares start 36rem from the center. (The brief had 34rem, where no
     line is: a line ran through the middle of each.) The layer is a whole number of squares wide (`round()`), so a column the screen's edge
     would cut isn't drawn. Under 1280 px there's no room for one, so none.
   - The SVG is placed three times down the page (7,680 px), not repeated: Chrome draws a repeating mask tile over about 2048 x 2048 px at a lower
     resolution, and the squares' edges blurred. A longer page needs a fourth.
   - None in print.
- Hidden tab: the pointer loop stops. (M9a paused the washes and the glow there too.)
- Touch: the washes, the grid and its patches; no cursor glow.
- Reduced motion: the washes, the grid and the squares; the cursor glow is off (M9a's choice). Off is the calmer choice: a
  large light field chasing the pointer is motion triggered by interaction (WCAG 2.3.3), and
  following without easing would still sweep color across the page.
- Without JS: the washes, the grid and the squares.
- Removed in M9c, for contrast: the three old washes (purple, blue, pink radial fields behind the content, 4.5-5%, on 66 / 78 / 88 s
  drifts), the breathing glow behind the hero's name (5%, 8 s) and the fixed page grain (overlay,
  22%). The header keeps its own grain (8.8). `theme-color`, the favicon tile and the timeline node
  fill follow `--color-bg`; `og.png` was regenerated on black.

### 8.7 Contrast over the background (measured)
Method (M9a): `qa/m9a/palette.mjs` composites every layer the way browsers do (sRGB "over") and finds
the brightest pixel each color can sit on; `qa/m9a/measure-preview.mjs` checked it against rendered
pixels (line maxima within 0.1). M9c re-ran it on black (`qa/m9c/palette-black.mjs`):
- **Brightest area** `#04131e` (Background washes): the cursor window's soft fill on the brightest wash pixel, `#031019`, the blue
  one's peak at the page's edge. Without the cursor the floor is `#031019` itself: accent-4 5.91, border-strong 3.55, LinkedIn
  3.38. (M9c: `#040306`, the fill on black. M9a: `#171b26`, a wash's peak with the breathing glow's tail and the fill.)
- **Frost card** `#171715`: the project cards' M9c frost on black. Since polish 2a the cards are glass
  (8.8), darker: `#181818` at the top-left corner to `#0b0b0b` at the bottom-right on black (8.25).
- **Lit line pixel** `#35162f`: the brightest 1 px line inside the cursor glow (the faint line, then
  the brightest ramp color, pink, over the brightest area). Strong (M11): `#1c273d`, the brightest point
  along the ramp, a purple-blue mix at `--glow-u` 1.63 (the ends are `#3f1937`, `#2c223e`, `#0e293a`,
  `#0d2b25`): an OKLCH mix can be lighter than both ends, so the ramp is sampled every 0.01. On a wash's peak: `#0f3636`, at
  the cyan end.

| Color | bg | surface | surface-hover | brightest area | frost card | lit: bold | lit: strong (M11) | lit: strong, on a wash's peak |
|---|---|---|---|---|---|---|---|---|
| text `#ffffe3` | 20.67 | 17.33 | 15.70 | 18.45 | 17.75 | 15.77 | 14.69 | 12.92 |
| text-muted `#d2d2c8` (color system; `#d1d1d1` was 13.75 / 11.53 / 10.44 / 13.47 / 11.81 / 10.49 / 9.77) | 13.79 | 11.56 | 10.48 | 12.32 | 11.84 | 10.55 | 9.82 | 8.62 |
| text-subtle `#9a9a8b` | 7.37 | 6.18 | 5.60 | 6.58 | 6.33 | 5.62 | 5.24 | 4.61 |
| accent `#a374ff` | 6.50 | 5.45 | 4.94 | 5.80 | 5.58 | 4.96 | 4.62 | 4.06 |
| accent-2 `#18a0fb` | 7.46 | 6.25 | 5.67 | 6.66 | 6.41 | 5.69 | 5.30 | 4.66 |
| accent-3 `#17f1d1` | 14.54 | 12.19 | 11.04 | 12.98 | 12.49 | 11.09 | 10.33 | 9.09 |
| accent-4 `#ee46d3` | 6.45 | 5.41 | 4.90 | 5.76 | 5.54 | 4.92 | 4.59 | 4.03 |
| accent-5 `#f9ad26` (color system) | 11.03 | 9.25 | 8.38 | 9.85 | 9.47 | 8.44 | 7.85 | 6.90 |
| metric `#ffd074` (removed in the color system) | 14.53 | 12.18 | 11.03 | 12.97 | 12.47 | 11.08 | 10.32 | 9.08 |
| github `#2da44e` | 6.53 | 5.48 | 4.96 | 5.83 | 5.61 | 4.98 | 4.64 | 4.08 |
| UI: border-strong `#6b6b5a` | 3.88 | 3.25 | 2.94 | 3.46 | 3.33 | 2.96 | 2.75 | 2.42 |
| UI: linkedin `#0a66c2` | 3.69 | 3.10 | 2.80 | 3.30 | 3.17 | 2.82 | 2.62 | 2.31 |
| UI: uva-blue-light `#6c7eb1` | 5.26 | 4.41 | 3.99 | 4.69 | 4.51 | 4.01 | 3.74 | 3.29 |
| UI: uva-orange `#e57200` | 6.74 | 5.65 | 5.12 | 6.02 | 5.79 | 5.14 | 4.79 | 4.21 |

- On black every text color keeps 4.5:1 everywhere, the 1 px lit-line pixels included, and on a wash everywhere but those
  pixels (the next exception); M9a's
  "bold" had accent-colored text at ~4:1 there. Every UI color keeps 3:1 on the page.
- Strong (M11, `qa/m11/glow-strong.mjs` solves it, `qa/m11/glow/lit-check.mjs` measures it): the model's
  floor is accent-4 4.59. Rendered, 44 pointer spots in the page margin covering `--glow-u` 0.03-2.96,
  the brightest line pixel near the window's center (crossings left out): Playwright's Chromium 4.52,
  Chrome 4.54, WebKit 4.59 for accent-4. Chromium draws about one level brighter per channel than the
  model (up to +0.004 luminance where the cyan-blue mixes leave the sRGB gamut and it maps them back),
  so the alphas sit one step under the model's exact solve (22.4 / 21.2 / 19.9 / 13.9%, which the mixes
  and Chromium's rounding took to 4.44). Hairline exceptions, both already there at bold: where two lit
  lines cross, one pixel reaches accent-4 3.06 (bold 3.60); on the hero's own `#323228` lines under the
  window, GitHub's green label 2.91 (bold 3.18; M9b's ~3:1 note) and body text 6.13 and up. UI colors on a
  lit pixel: border-strong 2.75, LinkedIn 2.62 (bold 2.96, 2.82), the same 1 px exception. Background washes adds one: a lit line
  over a wash's peak, at the page's very edge. Rendered (`qa/background-washes/lit.mjs`, the pointer on all five washes): accent-4
  4.04 in Chrome and 4.10 in WebKit, accent 4.07, GitHub's green 4.09, border-strong 2.43, LinkedIn 2.31 (4.55, 4.58, 4.61, 2.73 and
  2.60 on main). The other text colors keep 4.6:1 there.
- Project colors (polish 2g) model the glow behind the glass, so their brightest card background moved
  from `#221c21` to `#1b1f1e`: every resolved color kept its exact hex, ratios moved 0.01-0.05 (accents
  3.01:1 and up, the shimmer's lowest frame 4.68:1), and the build's warnings are unchanged.
- Surfaces separate better on black: `surface` 1.19:1 (was 1.08), `border` 1.62:1 (was 1.48),
  `border-strong` 3.88:1. No surface token was retuned. Shadows don't show on black, so edges come
  from borders and highlights.
- Headroom: the "vivid" lit lines (8.6) on black cost what "bold" cost on the old background
  (text-subtle 4.60, accent ~4.06, LinkedIn 2.31 on the hairline pixel). Not applied; an option if
  the color should read stronger.
- The 1 px hairlines cross glyphs; they don't sit behind whole words. Inside the hero the window lights
  the hero's own `#323228` lines (M9b).
- Header glass on black: the bar reads `#121212` at the top of the page (its own grain, 22%, inside
  the glass), so the nav keeps a visible edge without the old washes.
- M9a's numbers, for the record: brightest area `#171b26` (text 16.92, accent 5.32, LinkedIn 3.02);
  lit "bold" text 12.65, accent 3.98, LinkedIn 2.26.
- Nav hover preview `color-mix(in oklab, accent 55%, text-muted)` = `#b6a2ea`: 9.35 on black (`#b6a1ed`, 9.31, before the color system warmed the muted gray).
- Color system re-run (`qa/color-system/`: `palette-black.mjs` and `glow-strong.mjs` are the 9c and M11 models with
  today's colors and strong alphas; `glass-contrast.mjs`, `lit-check.mjs` and polish 2a's `edu-contrast.mjs` read
  rendered pixels in Chrome/Chromium): warm muted `#d2d2c8` is 13.79 on black, 11.66 on the glass card's brightest
  corner `#181818`, 9.82 on the brightest strong lit pixel along the ramp (model) and 9.70 rendered; under a hovered
  card's glare peak 11.10 (body) and 11.18 (links); on the education tile under the glow 11.55. Every other text
  color's numbers are unchanged; the floor is still accent-4 4.59 (model) / 4.52 (Chromium) on a lit pixel.

### 8.8 Glass and faux frost
The dark theme's values. The light theme's tints, sheens and shadows are in 8.58; the blurs are the same.

Until polish 2a at most three elements used `backdrop-filter` at once: the header (title bar), the
mobile menu panel, and since M9c the one hovered project card. Polish 2a lifts that cap for the glass
cards (Aarush's condition: only while 9c's stress test passes, 8.25): the education tile and every
project card, featured and in All projects, blur at rest, so up to five in view on the home page (the
header and four cards at 1440). With the overlay open it was eight (the header under its frost, the
frost, its bar and five cards); since the Technology filter milestone the overlay's cards don't blur, since the
frost behind them has blurred the page already, so it's three.
The fallback, real blur only for cards in or near the viewport (an IntersectionObserver), wasn't
needed. M9e added the overlay's frost layer and its bar (8.21). (The menu's panel is solid since Phone layout.) The menu and the overlay are modal:
while either is open the page is inert, and the other can't open.
- **Header**: `backdrop-filter: blur(22px) saturate(180%)` (with `-webkit-`), `bg` tint at 55%, a
  1 px inner top highlight (white 11%), a soft shadow (`0 6px 20px` black 25%), grain at 22%, the 1 px
  bottom border.
  - Once the page scrolls under it (an IntersectionObserver on a 1 px sentinel at the page top sets
    `data-scrolled`), a tint layer fades in over `--dur-base` (out `--dur-base-out`), so the tint
    goes from 55% to 70%, along with `--shadow-overlay`. This replaces M9's scroll-timeline shadow.
  - No `backdrop-filter` support (`@supports not`): a 94% tint.
- Measured on the real page (`qa/m9a/glass-contrast.mjs`: header text hidden, the background behind
  each label sampled at every 16 px of scroll, brightest 2%). On black (M9c): nav labels at least
  5.34:1 as accent and 11.30:1 at rest, the name 11.30:1 (390), the Resume label 11.46:1. M9a, on
  `#0e100f` with the washes: 4.59, 9.71, 9.13, 9.41.
- **Mobile menu panel**: solid `bg` since Phone layout, no longer glass, with the real header showing in its top strip
  (4.1). It was the header's glass at 82%; blurring the whole screen while it moves cost frames on slow phones, and it
  hardly showed.
- **Faux frost** (`@utility frost`, no `backdrop-filter`): `surface` at 86%, a top sheen (white 3% →
  0 over the top 40%), a 1 px inner top highlight (white 7%), `0 8px 24px` black 25%, grain at 20%.
  Used by the tech chips (and the education tile until polish 2a, the hero status pill until polish 1).
- **Glass cards** (`@utility glass-card`, polish 2a): the education tile and every project card
  (featured and All projects). Real frosted glass at rest, so the cursor grid behind a card blurs into
  a soft glow instead of showing through.
  - `backdrop-filter: blur(15px) saturate(150%)` (`--glass-card-blur`, `--glass-card-saturate`).
  - Project cards have a tint of their own color under the sheen (Fuller page): `--card-tint`, 8% of the dark set's accent in both themes (the light set's deep
    one turns gray this thin), and 45% of the accent in their edge. Hovering changes neither.
  - Fill: a sheen, `linear-gradient(to bottom right)` from white 7% at the top-left
    corner to white 2% at the bottom-right (`--glass-card-sheen-start/-end`). On black it reads
    `#181818` → `#121212` mid-card → `#0b0b0b`; the M9c frost was a flat `#191917`.
  - Grain: the shared tile at 3.5% (`--glass-card-grain-opacity`), plain gray specks (`::after`, behind
    the content). On a nearly clear fill an overlay blend acts the same, so there's none.
  - Edge (polish 2k, 8.41): a 1 px masked ring on the border box (`::before`), one opaque
    `--color-border-card` (`#2e2e2e`) on all four sides and corners, so neither the sheen under it nor the
    blurred page behind can tint it. Rendered: 46 on every side. Polish 2a's was white 12% (`--glass-card-edge`,
    gone) under a glint, white 28% at the top-left corner fading out by 35% of the diagonal
    (`--glass-card-glint`), and see-through, so the sheen brightened it toward the top-left: 106 at the
    corner, 65 mid-top, 40-47 elsewhere. The education tile's own UVA ring replaces the edge and keeps the
    glint over its blue end; it's the token's only use now. (Color system: that ring only shows on hover
    or focus inside; at rest the tile's own border is `border-card`, 8.4.)
  - `--shadow-glass-card` (2.7).
  - No `backdrop-filter` support: `--glass-card-solid`, surface at 90% (the M9c frost's fill).
  - Project cards: a `.card-glass` layer at `inset: -1px` behind the content (`z-index: -1`), so the
    glass's edge is the card's border (the surface keeps a transparent 1 px border, so nothing moved).
    It lifts and tilts with the surface; hover changes nothing on it (no blur switch, no fade).
  - The glare's `mix-blend-mode: screen` makes its stacking context a separate layer, and a
    `backdrop-filter` inside that layer sees none of the page. So the image, body and glare sit in
    their own isolated `.card-body`, and the glass is its sibling. The glare now blends with the
    content only; over the clear areas it's a plain 4.5-7% tint, which on the dark glass is within a
    level of screen. This also means the M9c hover blur never blurred anything (its "3 of 255 levels"
    was the blur doing nothing): the frost's 90% fill hid it.
  - In the overlay the cards keep the sheen, edge, grain and shadow without the `backdrop-filter` (Technology
    filter): the page behind is blurred by the frost, and a second blur per card is the largest cost while they glide.
    Under the sheen they have a dark tint, `bg` at 86% (`--glass-card-tint-menu`; 65% until Fuller page; Aarush asked for darker cards), so a
    bright spot behind never washes out the text.
  - No motion: nothing on the glass animates. Reduced motion changes nothing here.

### 8.9 Nav color wave (`ui/ColorWaveLabel`)
Rewritten in polish 2c: the purple slides along the bar like one color, in the direction of travel.
- Markup, at build time: each label's letters are spans (`aria-hidden`, `--i` = index, `--n` =
  length) next to a visually hidden copy of the whole label, so screen readers and voice control get
  the word. `aria-current="true"` marks the active item. The letters themselves change color: no
  pill, underline or overlay.
- Colors: rest `text-muted`, active `accent`, hover/focus preview `#b6a2ea` (8.7). They stay in
  ColorWaveLabel's CSS; the script only animates between them.
- Activation (click, or the scroll-spy), `src/scripts/color-wave.ts`:
  - **Direction follows travel along the bar.** Moving to an item on the right, the old item drains
    left to right (its leftmost letter empties first) and the new one fills left to right. Moving
    left, both run right to left.
  - **One continuous wave.** One front crosses the bar at one speed: the whole bar, first letter's
    center to last, in `--wave-sweep` (250 ms; ~0.8 px/ms at the nav's current labels, the speed
    follows the bar's width if the labels change). Each letter that changes starts when the front
    reaches its center (delay = distance from where the front starts ÷ speed) and changes over
    `--dur-fast` (`--ease-out`), so the drain flows straight into the fill across the gap, at the
    same speed throughout.
  - The front starts at the trailing end of what changes: the old item's left edge when moving
    right, its right edge when moving left.
  - **Jumps across items** (fast scrolling, a click from Experience to Stack): the front travels
    straight from the old item to the new one, and the items it crosses light up in passing, so the
    purple reads as one selection moving through the words (polish 2c, round 2; first built with them
    unlit). Each of their letters fills as the front reaches it (to the accent within `--dur-fast`),
    holds until the front has crossed the whole word plus a third of `--dur-fast` (~110 ms for
    Projects), then drains over `--dur-fast`: the word lights and empties in the travel direction.
    Only items that lie wholly between the front's start and the new item pass this way; the hero
    has none (from or to it, the color enters or leaves at the bar's start).
  - **The hero** (no item): scrolling down from it, the first item fills left to right at once, as if
    the color entered at the bar's start; scrolling back up into it, the active item drains right to
    left, as if it left there.
  - Timing: Experience ↔ Projects ends in ~265 ms, Projects ↔ Stack ~215, Experience ↔ Stack (the
    longest) ~340-390 (Projects' drain ends last going right). The new item settles by `--wave-sweep` +
    `--dur-fast` = 400 ms; a passing item can end up to ~50 ms later, ~450 ms in all.
  - Each letter is a Web Animation from the color it shows at that moment to its new one, held
    (backwards fill) until the front reaches it. While a host is in a wave its letters' CSS
    transitions are off (`[data-wave]`; a transition would override the animation), and come back
    once every letter has arrived.
- **Interruptions:** when the active item changes mid-wave, every letter restarts from its current
  color, and the new front starts from the old front's position (or the trailing end of what's lit,
  if that's further back), heading for the new item. A letter already on its way to its new color
  carries on at once. Going back to the item the color was leaving reverses the front. Nothing snaps,
  flickers or sticks half-colored; the end state is always "only the active item is purple".
- Hover and keyboard focus on a non-active item: the preview color fills left to right
  (`--dur-fast`, `--wave-step` 20 ms apart) and drains back right to left on leave (`--dur-fast-out`,
  `--ease-in-out`). Fine-pointer hover only. Unchanged in 2c.
- Scroll-spy (Header script; a rAF-throttled scroll listener since 2c, an IntersectionObserver band
  30% down the screen before):
  - A section becomes the one being read once its top crosses a line 40% of the way down the screen,
    with a 24 px buffer: the next section takes over only once its top is 24 px above the line, and
    the previous one comes back only once the current one's top is 24 px below it. A boundary resting
    on the line can't flicker.
  - The active item is the nearest linked section at or above that one. Activity and Contact (no
    nav items since M9 and polish 1) keep Stack active in both scroll directions; the hero has
    nothing active.
  - At the page's end, the last linked section is active.
  - A clicked item becomes active at once (one wave to it) and holds until the visitor scrolls by
    wheel, touch or keys (M9), so the sections the smooth scroll passes trigger no extra waves.
- Reduced motion: an instant swap (`--dur-fast` and `--wave-sweep` are ~0, so the script skips the
  animations). No JS: plain muted links, no current item.
- The mobile menu keeps its own `aria-current` accent color (vertical list, no wave), and below 768
  the header nav is hidden, so the swap is instant there. M9c's filter chips used the same component
  with `aria-pressed` until M9d removed them; the label now only follows `aria-current`.
- History: 9a's rule was "the old item drains from its side nearest the new item; the new one fills
  from its side nearest the old one, once half the old label has drained", per label, 20 ms a
  letter. Moving right, that drained the old item right to left, against the travel, and the two
  halves didn't line up into one motion (replaced in polish 2c).

### 8.10 Link arrows
Every arrow icon next to a link moves 2 px right and 2 px up (it points up-right), on fine-pointer
hover or keyboard focus of its own link:
- In: `--dur-fast`, `--ease-bounce` (polish 2h: out to ~4.5 px, then back to 2; `--ease-out` until then).
  Out: `--dur-fast-out`, `--ease-in-out`.
- It plays together with the link's own fill (Resume sweep, brand fill, ghost color). Since polish 2h a
  link with a fill (FillLink, ResumeButton) sets `--arrow-time` to 0.8x the fill's duration (336 ms in,
  437 ms back), so the arrow lands just ahead of the fill.
- One rule in `global.css` on `.link-arrow`, used by Button, ResumeButton (both arrows, so the dark
  copy stays aligned), SocialLink, the menu's Resume link and the linked tech chips below 768 (buttons
  since polish 2b, so the rule matches `a` and `button`). The footer's text links have none.
- ProjectCard's card-level 4 px nudge is removed.
- Reduced motion: no movement.

### 8.11 Hero intro
- On the first load of the home page in a tab (sessionStorage, read and set by the inline head
  script; never with a `#hash`), `html` gets `.intro`.
- The hero's five groups rise 12 px and fade in, `--dur-base` `--ease-out`, `--stagger-intro` (60 ms)
  apart, done at 480 ms. The groups are: the photo, the name, the role line with the
  location, the one-liner and the button row (Hero layout; the location was in the name's group until then).
- CSS only. Everything is in the HTML from the start: without JS there's no `.intro` and nothing is
  hidden. Under reduced motion, no animation.
- Replaces M9's avatar/status fade. This reverses the M1 decision "no entrance on the h1/lead"; LCP
  (the one-liner) is checked in Lighthouse.

### 8.12 Pointer loop (`src/scripts/pointer-loop.ts`)
- One `requestAnimationFrame` loop for every pointer-driven effect: the grid glow, and since M9b the
  project cards' tilt, glare and magnetic links.
- M9b: the background's script is its only importer and publishes it as `window.pointerLoop`; the
  card script uses that. A script with imports can't be inlined, and two importers made Vite split
  the loop into a shared chunk, so both scripts became external files and Lighthouse's FCP went from
  1.2 to 1.6 s (9a saw the same). Module scripts run in document order and the background comes
  first in `<body>`; the card script also waits for DOMContentLoaded if the loop isn't there yet.
- Passive listeners only (pointermove for mouse and pen, pointer leaving the window, scroll).
- It sleeps when every subscriber reports it has settled, and while the tab is hidden.
- Subscribers measure layout only on subscribe, on pointerenter and on resize (ResizeObserver).
  Per frame they only write custom properties and transforms.
- Budget: new 9a JS under ~6 KB gzipped. Stress test (Chromium, 4× CPU via CDP): p95 frame under
  20 ms, no long task over 50 ms.
- M9d: Vite only inlines a script under `assetsInlineLimit` (4 KB by default), so a component script
  that grew past it became a file. `astro.config.mjs` now inlines every component script whatever its
  size (8.20).

### 8.13 Every interaction, retimed
| Interaction | Where | What moves | In | Out |
|---|---|---|---|---|
| Link color | text links, footer, menu (the header name until polish 2j) | `color` → accent-2 | fast, ease-out | fast-out, ease-in-out |
| Nav wave | header nav (8.9) | letter `color` (Web Animations since polish 2c) | fast per letter, as a front crossing the bar in `--wave-sweep` (250 ms) reaches it; items crossed light in passing; ≤ ~450 ms in all | same |
| Nav hover preview | header nav | letter `color` → `#b6a2ea` | fast, 20 ms apart, left to right | fast-out, right to left |
| Arrow nudge | every link arrow (8.10) | `translate: 2px -2px` | fast, ease-bounce (polish 2h: to ~4.5 px and back to 2; ease-out until then); on a link with a fill, 0.8x the fill's slow (336 ms) | fast-out, ease-in-out; with a fill, 0.8x slow-out (437 ms) |
| Resume sweep | ResumeButton | strip/window `transform` | slow, ease-in-out (polish 2h; ease-out until then) | slow-out, ease-in-out |
| Brand icon fill | SocialLink | `clip-path` | slow, ease-in-out (polish 2h; ease-out until then) | slow-out, ease-in-out |
| Brand label | SocialLink | `color` (GitHub) / underline `scaleX` (LinkedIn) | fast / base, ease-out | fast-out / base-out |
| Email hover | CopyEmailButton | stroke `stroke-dashoffset` (one stagger late), right end `transform`, copy icon `scale` | slow, ease-in-out (polish 2h) / fast, ease-out / fast, ease-spring (polish 2h: it pops to ~1.09) | slow-out / fast-out, after 55% of slow-out (~300 ms, when the stroke has cleared it; measured on its path) / at once |
| Email press | CopyEmailButton | fill `clip-path`, labels `transform`, then the check `stroke-dashoffset` | slow, then base; holds 1.5 s | reverse: base, then slow |
| Press | Button, ResumeButton, SocialLink, CopyEmailButton, tech tiles, the technology filter's button, chips and actions (`press` + `press-timing`) | `scale(.97)` (.98 until polish 2h) | fast, ease-out | back on ease-spring (polish 2h): fast while still hovered, fast-out otherwise; overshoots to ~1.003 |
| Overlay X hover (polish 2f, 8.35) | the All projects close button | frosted disc `opacity`; X and ring `color` → accent; X `rotate: 90deg`, `scale: 1.15` (1.08 until polish 2h) | disc and colors base, ease-out; the turn and grow together, slow, ease-spring (polish 2h: to ~99° and back to 90°) | disc and colors base-out; turn and grow slow-out; ease-in-out |
| Overlay X close (polish 2f) | the same, closed with it or the keyboard | button `scale: .88` (press), then the strokes' `stroke-dashoffset` (un-draw toward the center) and the X's `rotate(45deg)` more | press fast, ease-out, the overlay's close waiting ≤ 60 ms for it; collapse over the first 40% of the close, ease-in-out, then the ring (Smooth entrances, 8.21) | — (closed) |
| Project card | ProjectCard (M9b, 8.15) | lift, ring, glare, title grow and shimmer, image zoom, tag lift, tilt, magnet (the glass is the same at rest and hovered since polish 2a) | 0 / 60 / 120 / 160 + 40·i ms, base, slow, fast; shimmer 630 ms `--ease-sweep` (M9c) | -out partners, all at once |
| First-scroll entrance (8.39) | every piece after the hero | `opacity`, `translate: 0 16px → 0` | slow × 1.2 (0.5 s), ease-entrance, 140 ms of steps at most, once, 3% up the screen | — |
| Featured parallax (M9c) | the Projects section's first card's image (M9e: `data-parallax`) | `translate: 0 -4% → 4%` (image at `scale` 1.1) | follows its time on screen (view timeline) | — |
| Filter chip (M9c, removed in M9d) | ColorWaveLabel letters, the pressed ring | letter `color` (wave), ring `opacity` | fast per letter, 20 ms apart; ring base | fast-out; ring base-out |
| Filter reflow (M9c, replaced in M9d) | project cards, everything after the grid | view-transition groups (`transform`), snapshots `opacity` | staying: slow, ease-out, 40 ms apart; arriving: base, after half of base; after-content: slow | leaving: base-out, ease-in-out |
| Filter glide (Technology filter, 8.21; M9d's reorder before) | the overlay's project cards | FLIP `transform` (Web Animations) and `.card-body`'s `filter` (grey), as one | slow-out, ease-entrance, all together | the same |
| Filter chips (Technology filter) | the overlay's bar | a new chip: `opacity`, `scale: .9 → 1`; the others: `translate` from where they were; the row's faded edges | new: slow, ease-out; slides: slow, ease-entrance; edges fast | a removed chip: fast, ease-in, where it was |
| Filter checklist (Technology filter) | under the bar | `opacity`, `translate: 0 -4px → 0`; the button's chevron `rotate: 180deg` | fast, ease-out; chevron base | fast-out, ease-in (an exit) |
| Card highlight (M9d) | the cards using the technology | accent ring + glow `opacity` | slow, ease-out, from half of slow (each as it lands), holds 900 ms (~1.9 s in all) | slow-out, ease-in-out |
| Tech pill (M9d; removed by the Technology filter) | "<Tech> first" by the Projects heading | `opacity`, `translate: 0 4px → 0` | base, ease-out | base-out, ease-in (an exit, polish 2h) |
| Grid extras (M9e, 8.21) | a non-featured project joining or leaving the grid | arriving: `opacity`, `translateY(16px → 0)` (WAAPI); leaving: `opacity` where it was, out of the flow | slow, ease-out, from half of base, 40 ms apart | base-out, ease-in (an exit, polish 2h) |
| All projects open (M9e) | the overlay (8.21) | frost `opacity`; panel `opacity` + `translate: 0 24px → 0`; the first screen's cards `opacity` + `translate: 0 16px → 0`, 40 ms apart | frost and panel fade base, rise slow, cards slow, ease-out | everything together, base-out, ease-in (an exit, polish 2h) |
| Lite card (M9e) | the overlay's cards | lift, ring, glare `opacity` (resting spot), link fills, arrows | base / slow / fast, as the grid's | -out partners |
| Tech tile (M9d) | tech chips that lead to projects (buttons since polish 2b) | border → cyan mix, name → `text`; press `.97` | fast, ease-out | fast-out, ease-in-out; press back on ease-spring |
| Hero intro | hero (8.11) | `opacity`, `translateY(12px → 0)` | base, 60 ms apart | — |
| Glass tint | header | tint layer `opacity` | base, ease-out | base-out, ease-in-out |
| Menu open / close (Phone layout, 4.1) | `<dialog>` | panel `clip-path`; bars `transform`; links `opacity` + `translateY(-12px)` | panel, bars and the links' move 1.2 × slow, `--ease-drawer`; the links' fade slow, 40 ms apart | the same backwards; the links' fade fast-out, together |
| Cursor glow | background (8.6) | window `transform`, `--glow-u` (M9c; `--px`/`--py` before) | ~70 ms trailing, follows the pointer and the scroll; fades in over slow (M9b; base in M9a) | fades out over slow-out when the pointer leaves (M9b; base-out in M9a) |
| Progress bar | page top | `scaleX` on the scroll timeline | follows scroll | — |
| Focus ring | every control | outline | instant | — |
| Header name (polish 2j, 8.40) | the name link | `color` → accent; text `scale: .96` from its left edge; a click: a damped-spring bounce on `transform` (to ~.94, ~1.02, ~.99, rest) | color fast, scale base, ease-out; bounce 630 ms (1.5 × slow), sampled spring | fast-out / base-out, ease-in-out |
| Menu number (polish 2j) | the menu's 01/02/03 | `translate: 4px 0` | fast, ease-out | fast-out, ease-in-out |
| Project tag (polish 2j) | a card's tag buttons (grid and overlay) | `transform: translateY(-1px)` on top of the card's tag lift; border → 70% accent mix; text → `text-muted` | fast, ease-out | fast-out, ease-in-out |
| Tech tile lift (polish 2j) | linked tech tiles | `translate: 0 -2px`; logo `rotate: -4deg` | lift fast, ease-out; tilt slow, ease-bounce (to ~-9°, settles at -4°) | fast-out / slow-out, ease-in-out |
| Contribution day (polish 2j) | the calendar's days | `--day-scale` 1 → 1.2 while its tooltip shows; tooltip `opacity` + `translate` 2 px (keyframe) | fast, ease-out; tooltip fast, ease-out | fast-out, ease-in-out; tooltip at once |
| Let's talk underline (polish 2j) | Contact heading, while any of its links is hovered or focused | 2 px text-color line `scaleX(0 → 1)` from the left | slow, ease-in-out | slow-out, ease-in-out |
| Footer link underline (polish 2j) | footer text links | accent-2 underline `scaleX(0 → 1)` from the left over the grey one; text → accent-2 | base, ease-out; color fast | base-out / fast-out, ease-in-out |

### 8.14 Measured (M9a)
- Stress test (`qa/m9a/stress.mjs`): headed Chrome 1440 × 900 at 2x, CDP CPU throttling 4x (a fixed
  busy loop measured 3.4-4.3x slower), rAF frame times and long tasks over a cursor sweep across every
  screen of the page, a wheel scroll top to bottom and back, and every nav item clicked twice, 90 ms
  apart.

  | Build | Display | p95 frame | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|---|
  | main (pre-9a) | 120 Hz | 9.2 ms | 9.4 ms | 0 | 0 |
  | 9a, background only | 120 Hz | 10.0 ms | 17.2 ms | 0 | 0 |
  | main (pre-9a) | 60 Hz | 17.6 ms | 17.8 ms | 0 | 0 |
  | 9a, final (three runs) | 60 Hz | 17.5-17.6 ms | 17.7-17.8 ms | 0 | 0 |

  The display switched from 120 to 60 Hz between runs; at 60 Hz every frame of both builds lands on
  the next vsync.
- Break tests (`qa/m9a/break.mjs`), all passing: ten nav clicks 12 ms apart (only the last is current,
  every letter on its final color, no wave flag, transition or `will-change` left), fast wheel
  scrolling down and up at 1440 and 390 (the current item matches the reading-line rule every time),
  resizing to 700 mid-wave and back, an odd width (the lit grid stays on the page grid), reduced
  motion (no glow, loops or intro; the wave and preview swap instantly), JavaScript off (no current
  item, everything visible, the grid shows, no glow).
- New JS: 1.3 KB gzipped (pointer loop, background, color wave, header observers). The home page is
  44.0 KB gzipped (was 39.9).
- Lighthouse mobile (local production build, three runs each): before 100 / 100 / 100 / 100 (FCP
  1.1 s, LCP 1.7 s, TBT 0, CLS 0); after 99 / 100 / 100 / 100 (FCP 1.2 s, LCP 1.8-1.9 s, TBT 0, CLS 0).
  The HTML crossed into a third simulated round trip and style/layout grew (55 to ~90 ms
  unthrottled). Shipping the component scripts as separate files was tried and made FCP worse
  (1.7 s), so they stay inline.


### 8.15 Projects interactions (M9b)
The project cards are the site's most playful part. They stay fast (transform and opacity only) and easy to
scan: at rest they read like site 3's cards (a thin border, no fill), and every effect plays because the visitor
did something. In = the in timing, out = its -out partner with `--ease-in-out` (8.5). Delays apply only on the
way in; on leave everything unwinds together, so nothing waits half-animated.

**Site 3's projects section, measured** (WebKit 26.6, Playwright, 2026-10-02; captures in
`reference/site3/projects/`, git-ignored, numbers in its `measurements.json`):
- From 1024 it's four full-width rows (title and year on the left, role and stack on the right, a `#323228`
  rule under each); the whole row links to the live site. Hover: the title slides `translateX(48px)` and turns
  `#ffffe3 → #00bad5` over 500 ms `cubic-bezier(.4,0,.2,1)`; the year slides 48 px right and the role/stack line
  48 px left over 300 ms. Hover-out plays the same transitions back. No cursor follower, no image.
- Below 1024 it's a one- or two-column grid of image cards (rounded image, title, stack, year) with no hover and
  no focus effect.
- Keyboard focus: WebKit's default 3 px ring in the text color. Focus doesn't play the hover effect.
- Scroll-in: the heading fades in from `blur(10px)` and `translateY(16px)`; each row or card fades in from
  `blur(10px)`, `translateY(24px)` and `scale(.96)` over ~700 ms with a soft ease-out (95% done at ~480 ms),
  150 ms apart (the four rows started 337, 486, 636 and 786 ms after the scroll). Each item starts when it
  enters the screen; in our run nothing reset after scrolling away.
- Also there: a static 80 px cream badge on the heading's rule, the "Load More" sweep button (3.1 #5), and two
  copies of the list in the markup (rows and cards).

| Site 3 | Verdict | Why |
|---|---|---|
| Row title slides 48 px and recolors | ADAPT | The title grows 4% and plays a one-time shimmer instead (C6, C7). A 48 px text slide inside a card distracts (3.1 #3) |
| Year and role/stack slide ±48 px | DROP | Meta text in motion pulls focus from the content (3.1 #4) |
| Image cards with no hover | ADAPT | Ours get the staged hover below |
| Reveal with blur, 150 ms apart | ADAPT (9c) | Opacity and a 16 px rise, no blur (`filter` on big areas is expensive), 60 ms apart: at 150 ms the fourth card lands 450 ms after the first |
| Default ring, no hover on focus | ADAPT | Keyboard focus plays the hover sequence, plus the 2 px accent ring |
| Whole row is one link | ADAPT | Cards keep separate GitHub and Live demo links (hireability 5) |
| Cream badge on the heading rule | DROP | Decoration with no content |
| Load More sweep | KEEP | Already ours since M9 (the section's "All repos on GitHub" button; "View all repos" since M9e) |
| Two copies of the markup | DROP | One card markup at every width |
| Magnetic CTA (3.1 #6, up to ~41 px with a spring) | ADAPT | A few px, on the card links only, eased by the pointer loop (C12) |
| (not on site 3) | — | Tilt, frost, glare, image zoom and the tag stagger come from the M9b brief |

**Built in M9b:**

| # | Interaction | Trigger | What moves | Starts | In | Out |
|---|---|---|---|---|---|---|
| B1 | Grid reveal | fine pointer anywhere | the glow window's `transform` (--mx/--my, ~70 ms trail), its line color (--px/--py) | follows | — | — |
| B2 | Reveal fade | pointer leaves / re-enters the window | window `opacity` | 0 | slow, ease-out | slow-out, ease-in-out |
| C1 | Lift | card hover (fine pointer) or keyboard focus inside | surface `translate: 0 -4px` | 0 | base | base-out |
| C2 | Frost blur (retired in polish 2a) | — | the cards are glass at rest (8.8), so hover has nothing to switch. M9c switched on `blur(12px)` on hover; M9b faded the frost in | — | — | — |
| C3 | Accent ring | same | ring `opacity 0 → 1` | 0 | base | base-out |
| C4 | Glare | same | the card-accent spotlight over the card (screen-blended, so it only lightens); `opacity`, and it follows the pointer by `transform` (lerp .12) | 0 | base | base-out |
| C5 | Tilt | fine pointer over the card | surface `perspective(1000px) rotateX() rotateY()`, at most 6° per axis; the side under the pointer rises toward the viewer | continuous | lerp .12 per 60 Hz frame (dt-corrected) | 99% back within slow-out |
| C6 | Title grow | hover or focus | `h3` `scale 1 → 1.04`, origin left | 60 ms | base | base-out |
| C7 | Title shimmer | hover or focus | a band from the card's `shimmerFrom` to its `shimmerTo` (default purple → pink) sweeps through the letters (`background-position`, `background-clip: text`), then the title is plain text color | 60 ms | `--dur-shimmer` 630 ms, `--ease-sweep`, once (M9c; was slow 420 ms, `--ease-in-out`) | removed at once |
| C8 | Image zoom | hover or focus | `img` `scale 1 → 1.04` inside its frame (a browser frame's window, each phone's screen; project-cards-v2) | 0, with the tilt | slow, `--ease-glide` | slow-out, `--ease-glide` |
| C9 | Tags lift | hover or focus | each tag `translateY(-2px)` | 160 ms + 40 ms per tag | fast | fast-out, together |
| C10 | Link fill | the link's own hover or focus | the icon's brand copy rises (`clip-path`): GitHub green, Live demo `--color-demo`; the label takes the color | 0 | slow | slow-out |
| C11 | Arrow nudge | same | 2 px up and right (8.10) | 0 | fast | fast-out |
| C12 | Magnet | fine pointer within 8 px of a link | the link `translate`s toward the pointer by a quarter of the offset, at most 4 px across and 3 px down | continuous | lerp .2 per 60 Hz frame | eases back the same way |
| C13 | Press | tap on a card (touch) | surface `scale .97` (polish 2h) | 0 | fast, ease-out | fast-out, ease-spring (polish 2h) |
| C14 | Metric icons (M10a, 8.23) | hover or focus | each icon's own move: the dot pulses (again and again while on), the trend arrow nudges up, the bolt flickers, the clock's hands sweep, the dollar flips, the download arrow drops, the bars dip | 160 ms + 40 ms per metric | held: fast; one-shots: slow; the pulse `--dur-live-pulse`, repeating | held: fast-out, together; one-shots and the pulse removed at once |
| C15 | GitHub stars (M10a, 4.4) | hover or focus | the grey star twinkles: `scale` to 1.25 and `rotate` 72° | 60 ms (with the title) | slow, `--ease-in-out`, once | removed at once |

- Image zoom timing (Projects section milestone, Aarush's exception to the locked card interactions): it starts with
  the card and slows down along with its tilt, both ways. It waited 120 ms and then ran on `--ease-out`, which covers
  half the move in its first 10% and read as a jump. The image gets `will-change: scale` with `data-active`, so
  it has its own layer before it moves. Measured in 8.50.
- Keyboard focus plays C1-C4, C6-C9, C14 and C15 (the glare at its resting spot), no tilt or magnet. Touch gets C13 and
  the links' own press; no hover sequence, tilt or magnet.
- The card's accent tints only the glare, the ring and the tags. Links keep their brand colors.
- Reduced motion: no grid reveal, tilt, magnet, shimmer, stagger, lift, grow, zoom, metric or stars motion (M10a);
  ring, glare (at rest) and link fills swap instantly.
- Without JS: the whole CSS sequence still plays; no tilt, magnet or glare tracking.

**How it's built** (`src/components/Projects/ProjectCard.astro`):
- The `<article data-card>` never moves: it's the steady hover target, so a tilting edge never
  slips out from under the pointer. Inside it `.card-surface` (isolated) takes the lift (`translate`,
  CSS) and the tilt (`transform`, JS) and holds, bottom to top: the glass (`glass-card`, `inset: -1px`,
  `z-index: -1`; polish 2a, the M9c frost layer before), then `.card-body` (isolated, so the glare's
  blend stays inside it, 8.8) with the image frame (`overflow: clip`, so only the image is clipped),
  the body and the glare clip, then the flash and the ring (`::after`). Since project-cards-v2 the image
  frame is `ProjectFrame.astro` (4.4): every screenshot in it carries `.card-image`, which the card styles
  with `:global()`, so C8's zoom and the parallax reach a framed screenshot inside its own window or
  phone screen, and the frame's surface, bar and outlines stay still.
- The featured cards sit in one more box, `.card-lean`, between the `<li>` and the card (Tilting project cards, 4.4): the `<li>`
  moves for the entrance, `.card-lean` leans, `.card-surface` lifts and tilts, so no two share a transform. The hover target leans
  with it. A card can lean as the pointer enters, when `measure()` runs, and is straight a moment later: so it takes the card's box from
  the `<li>`, which never leans, and turns the links' boxes back around its center. Without that the tilt was up to 0.5° off.
- State: `--on` is 1 on fine-pointer `:hover` or `:has(:focus-visible)` (a mouse click on a link
  doesn't count, M4). Every effect reads it (`opacity: var(--on)`, `translate`, `scale` and the
  delays multiply it), and card-level `--card-fast/-base/-slow/-ease` switch between the in and out
  timing, so hover-out uses the -out partners with no delays.
- Glare: a 140%-wide square radial gradient in `--glare-<accent>`, resting 30% across and 15% down
  the card, moved under the pointer by `transform` (lerp .12). It sits over the content with
  `mix-blend-mode: screen`, so it only lightens (the screenshot too, like a reflection). Its alpha
  per accent (violet 6, pink 7, aqua 4.5, orange 5, rose 6%) is solved on rendered pixels so every
  text color keeps 4.5:1 at its peak (8.16). Other colors (polish 2g) follow the rule those land on in
  the model: the largest 0.5% step keeping the GitHub label at 4.75:1, 7% at most (8.37).
- Title: the `h3` scales from its left edge. The text inside is an inline box carrying the shimmer,
  with `background-clip: text` and its position animated from 100% to 0 once.
  - The gradient is solid text color to 38%, the card's `--shimmer-from` at 46%, `--shimmer-to` at
    54%, solid again from 62%. It's interpolated in OKLab, so the band's middle doesn't dip.
  - It's `--shimmer-size` (280%) wide, so the 8% soft edges stay outside what shows at either end and
    the title is solid before and after. 9b used 250% with 6% edges.
  - It's declared in the card's own rule, not in tokens.css: a `var()` inside a `:root` token resolves
    at `:root`, which would lose the card's colors.
  - The card's inline style sets `--card-accent`, `--card-glare`, `--shimmer-from` and `--shimmer-to`
    from its data (4.4): a preset's tokens when it's used as is, otherwise hex values (polish 2g,
    `src/lib/card-colors.ts`).
  - Timing (M9c): `--dur-shimmer` 630 ms on `--ease-sweep`, after the 60 ms title delay. Measured
    with `qa/m9c/shimmer-timing.mjs`: in 9b (420 ms, `--ease-in-out`) the band was done ~500 ms after
    the pointer entered the card; now it's done at ~690 ms (WebKit) to ~710 ms (Chrome).
- Shimmer contrast check (M9c, `src/lib/shimmer.ts`; enforced since polish 2g, 8.37):
  - At build time the whole band (text → from → to → text in OKLab, 32 steps each) is checked against
    a model of the brightest background a hovered title can have. The model is: black, the cursor
    glow's soft fill plus two crossing lit lines as the glass's blur leaves them (a 1 px line keeps
    1 / (sqrt(2 pi) 15) = 2.7% of its strength), the glass's sheen at its brightest (7%), the grain
    taken as white specks at 3.5%, then the glare's peak, screen-blended (polish 2a; the M9c frost
    before).
  - Under 4.5:1, the build lightens the pair (8.37) and prints `[colors] warning: "<title>" (<file>)
    Shimmer start: ...` for a pick that had to change. Until polish 2g it only warned (`[shimmer]`).
  - Under the M9c frost the model matched rendered pixels (`qa/m9c/contrast.mjs`, the brightest 2%
    behind each title) within 0.0001 luminance. On the glass it's brighter than what renders (it keeps
    the sheen's corner value and white grain), so it can only warn early (8.25).
  - Every placeholder pair passes unchanged. Since polish 2a the model errs on the safe side: violet → pink on a
    violet card models 4.68:1 where 5.09 renders (8.25). Under the M9c frost the lowest was 4.90:1, the
    highest 6.56. `qa/m9c/shimmer-matrix.mjs` prints the full table.
  - Rendered, Chrome and WebKit, M9c: shimmer colors 4.94-11.08, GitHub label 4.87, every other text
    color higher.
- Script (1.3 KB gzipped): one pointer-loop subscriber per card. `measure()` caches the card's and
  links' boxes in page coordinates (on entering the card and on resize); `frame()` lerps and writes
  only `transform`/`translate`. `data-active` (set on `pointerenter`) gives the surface, glare and links
  `will-change` while the pointer is on the card and until a slow-out after everything settles; then
  the inline transforms are removed. Off for coarse pointers and under reduced motion.
- Text on the tilted surface is resampled by the compositor, so it's slightly softer while tilted
  (crisp at rest, on keyboard focus and in WebKit); readable at 1x at the full 6°.
- Touch: `:active` (iOS needs a touch listener: one passive `touchstart` on the list) scales the
  surface to .97 (.98 until polish 2h), back on `--press-ease` (ease-spring); the links' own press is skipped inside cards so it doesn't double.
- Fields planned for M10a/b: nothing assumes four cards, a card size, two links, one metric line or a
  tag count. (M10a replaced the metric line with 0-3 metrics; their stagger covers all three.) A featured card spanning two columns tilts the same (angles come from its own box, the
  glare is sized from its width); 0-2 links work (the magnet loops over what's there); the tag
  stagger caps at the sixth tag; the zoom's origin reads `--image-focus` (image focus); cards are
  re-measured when the pointer enters them (9c); `visible` and `order` only change
  what's rendered.

**Planned for 9c:** the scroll reveal and the filter chips, built in M9c (8.17). Changed from this plan: the
reveal fires 5% before a card enters the screen (not at 85% of it), and the reflow uses the View Transitions API
instead of FLIP, with the same timings.

### 8.16 Measured (M9b)
- Background (step 2), `qa/m9a/stress.mjs` unchanged: headed Chrome 1440 × 900 at 2x, 4x CPU over CDP
  (calibrated 3.5-4.0x), a 120 Hz display this time.

  | Build | p95 frame | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|
  | main (9a), two runs | 9.2 ms | 17.3-24.2 ms | 0-1 | 0 |
  | M9b background, two runs | 9.2 ms | 17.0-41.1 ms | 0-1 | 0 |

  One frame over 20 ms per run at most, during the wheel scroll, in both builds; no long tasks.
- Leave fade measured in Chrome and WebKit: opacity 1 → 0 within ~550 ms (0.36 at 300 ms in Chrome).
- The window's lines land on the hero grid's lines (offset 0 mod 64 px in x and y) in both engines.
- Project cards (steps 3-5), `qa/m9b/stress.mjs`: 9a's test plus a serpentine over 5 rows of every
  card, along its links, twice; headed Chrome 1440 × 900 at 2x, 4x CPU (calibrated 3.4-3.6x), a 60 Hz
  display this time.

  | Build | p95 frame | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|
  | main (9a) | 17.6 ms | 17.8 ms | 0 | 0 |
  | M9b, two runs | 17.6 ms | 17.7-17.8 ms | 0 | 0 |

  At 60 Hz every frame of both builds lands on the next vsync.
- Sequence timing (`qa/m9b/cards.mjs`, every frame from `pointerenter`, Chrome 1440): lift, frost and
  glare start at the first frame (15 ms), the title and shimmer 51 ms later, the image 116 ms later, the
  tags 151, 201 and 234 ms later; the shimmer is done at ~480 ms and the image at ~500 ms. WebKit the
  same within a frame.
- Contrast on rendered pixels (`qa/m9b/contrast.mjs`: the glare's peak over each text group, text
  hidden, brightest 2% of the pixels behind it, frost and grain included), lowest per text color over
  the four placeholder accents and rose, Chrome and WebKit: text 14.50, muted 9.49, subtle 5.09,
  metric 10.29, shimmer purple 4.56, shimmer pink 4.53, GitHub label 4.51, Live demo label 7.82. The
  first glare alphas (6.5-11.5%) measured 4.12-4.41 for GitHub and the shimmer, so they were lowered.
- Break tests (`qa/m9b/break.mjs`, Chrome and WebKit, 8/8 each; `qa/m9b/touch.mjs`): 20 hover in/outs
  15 ms apart, resizing 1440 → 700 → 1440 while hovered (the tilt stays finite), reduced motion
  (frost, ring and glare on at once; no tilt, magnet, shimmer, stagger or movement), JavaScript off
  (the CSS sequence plays, no inline styles), keyboard focus (sequence without tilt or magnet), and a
  touch press (.98, no hover sequence). After each, 2 s later: no inline transform, no `data-active`
  or `will-change`, no running animation, every property back at rest.
- New JS: the card script, 1.3 KB gzipped (the pointer loop was already there). All scripts stay
  inline; the home page is 46.7 KB gzipped (44.4 before M9b).
- Lighthouse mobile (local production build, three runs each): before 100 / 99 / 99 performance
  (FCP 1.2 s, LCP 1.7-1.9 s, TBT 0, CLS 0); after 99 / 99 / 99 (FCP 1.2 s, LCP 1.9 s, TBT 0, CLS 0).
  Accessibility, best practices and SEO 100 before and after.

### 8.17 Scroll reveals and filters (M9c)
Built on 9a's motion tokens and ColorWaveLabel and 9b's cards. Every timing below is a token (8.5).

**Timings, against site 3's projects section** (`reference/site3/projects/measurements.json`, 8.15):
- Site 3: each row or card fades in from blur(10px), 24 px down and scale .96. One reveal takes about
  700 ms (95% done by about 480 ms), and items start 150 ms apart as each enters the screen.
- Ours: the same idea, roughly twice as quick and without the blur, as the table shows.
- `qa/m9c/compare-reveal-<width>.png` sets site 3's frames at 0 / 120 / 240 / 360 / 480 / 700 ms
  over ours at the same times.

| | Site 3 | Ours |
|---|---|---|
| Blocks (headings, entries, chips...) | 700 ms, 24 px, scale .96, blur 10 px, 150 ms apart | `--dur-base` 240 ms, `--ease-out`, `translate` 20 px (`--reveal-rise`), `scale` .98 → 1 (`--reveal-scale`), `--stagger` 40 ms apart, at most 8 steps per batch |
| Project cards | same | `--dur-slow` 420 ms, `--ease-out`, 16 px (`--reveal-card-rise`), no scale, `--stagger-card` 60 ms apart |
| Trigger | as it enters the screen | 5% of the screen's height before it enters (`rootMargin: 0px 0px 5% 0px`), once |
| Replays | none in our run | none: once per block |

Polish 2i turned these reveals into per-section entrances (8.39): every piece's move, the trigger's
reach above the screen, reloads and the footer changed there. The list and rules below are M9c's.
The Smooth entrances milestone replaced both: one fade and rise for every piece, 0.84 s, starting on the screen
rather than below it, and nothing skipped on a fast scroll. 8.39 has the current rules.

**Scroll reveals** (`ui/ScrollReveal.astro`, home page only). Every block marked `data-reveal`:
- Experience: eyebrow, `h2`, each timeline entry, each education tile.
- Projects: eyebrow, `h2`, each card (`data-reveal="card"`), the "All repos" row.
- Tech stack: eyebrow, `h2`, each group heading, each chip.
- Activity: eyebrow, `h2`, the calendar block (calendar, total, link, legend).
- Contact: eyebrow, `h2`, the line, the controls row.
- Footer: the © line, the credits line (removed in polish 2l), the wordmark (M9d removed its controls row).
- Not the hero: it keeps 9a's intro (8.11).

How:
- Hidden only by the script, only under `html.js` and `prefers-reduced-motion: no-preference`:
  `data-reveal-state="hidden"` is `opacity: 0` with the rise and scale. Without JS, or if the
  script never runs, nothing is hidden.
- Never hidden: anything visible as the page opens; with a `/#link`, the target, everything before
  it and a screen after it (the browser may not have scrolled there yet when the script runs);
  everything on a reload or back/forward (the scroll is set after the script runs, 8.27).
- One IntersectionObserver. Blocks arriving in the same callback are sorted into reading order and
  delayed one stagger after another (`--reveal-delay`).
- After its transition (by time, not `transitionend`, which a block hidden mid-reveal never fires)
  the state attribute and the delay are removed, so nothing of the reveal stays on the element and
  its own transitions are untouched.
- Focus inside a hidden block shows it at once (Tab, find-in-page). Printing, switching to reduced
  motion and the filter (`window.revealNow`, removed with the grid filter) show blocks at once too.

**Featured image parallax.**
- The grid's first card (by `featuredOrder`, M9e; by `order` before) has `data-parallax` (M9c called it
  `data-featured`, before the field of that name existed).
- Its image moves `translate: 0 -4% → 4%` (`--parallax-shift`) on a CSS view timeline over its time
  on screen. It's drawn at `scale` 1.1 (`--parallax-scale`) so its frame never shows, with the hover
  zoom multiplied on top. Transform only, on the compositor.
- Without scroll-driven animations, or under reduced motion: no movement, normal size. Measured the
  same in Chrome and WebKit 26.6.

**Filters (M9c, replaced in M9d by 8.19).** A row of chips (All, then every technology, most used
first; ColorWaveLabels with `aria-pressed` and a ring) and each card's tags showed only the projects
with that technology: `html[data-filter]`, build-generated `display: none` rules, `#filter-<slug>`
URLs, and a View Transitions reflow (leaving cards faded out, staying ones glided, arriving ones faded
in, the content below glided along). M9d removed the chips, the hiding and the view transition: the
first view transition on a page was a 50-106 ms task at 4x (8.18), and its snapshots can't follow the
scroll a tile click starts. Old `#filter-<slug>` links now land at the top of the page. The full M9c
spec is in git history (PR #19).

**Reduced motion**: no reveals, parallax or stagger. **Without JS**: everything visible.

**Fields planned for M10a/b**:
- `visible`: filter in `getProjects` (built in M9e).
- Technologies: read through `projectTech`, which reads `tags` today.
- `order` (M9e: `featuredOrder` in the grid, `allOrder` in All projects): DOM order, which also orders
  the reveal and reorder staggers.
- `featured` (built in M9e): the section shows only featured projects, four at most (4.4).
- Image focus: the zoom's and parallax's origin.
- Metrics (0-3 since M10a) and link toggles: no assumptions.
- `accent`, `shimmerFrom` and `shimmerTo`: card data (4.4).
- Checked with a throwaway fifth project:
  - 7 tags including C++, C# and Node.js.
  - No links, a two-line title, a blue → aqua shimmer, first by order. It became the featured card.
  - 17 chips wrap to five rows at 390 (M9c's chip row, removed in M9d).

### 8.18 Measured (M9c)
- **Stress test** (`qa/m9c/stress.mjs`): headed Chrome 1440 × 900 at 2x, 4x CPU over CDP, a 120 Hz
  display. It runs M9b's phases plus three more:
  - a fresh wheel scroll top to bottom with every reveal firing (`reveal`);
  - every chip clicked 10-90 ms apart, three times over (`filters`);
  - sweeps across the cards between chip clicks, with a card's tag clicked mid-sweep
    (`filter-sweep`).

  Runs whose calibration loop measured under 3.4x were discarded (two read 1.1-1.2x).

  | Build | Calibration | p95 frame | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|---|
  | main (9b), M9b's test | 3.5x | 9.2 ms | 17.5 ms | 0 | 0 |
  | M9c, first filter build (a style sheet per click) | invalid | 9.3 ms (filters phase 83.4 ms) | 100.8 ms | 30 | 23 (50-75 ms, one per click) |
  | M9c, final, run 2 | 4.3x | 9.3 ms | 99.7 ms | 35 | 0 |
  | M9c, final, run 3 | 4.0x | 9.3 ms | 84.3 ms | 25 | 0 |

  Per phase, final (runs 2 / 3), p95: reveal 16.8 / 16.4, sweep 9.2 / 9.2, cards 9.2 / 9.2, filters
  16.7 / 16.0, filter-sweep 16.7 / 9.3, scroll 9.3 / 9.2, nav 9.2 / 9.2 ms. The frames over 20 ms
  are the filter transitions' first frames (below).
- **Filter clicks alone** (`qa/m9c/filter-perf.mjs`, `filter-loaf.mjs`, `click-cost.mjs`, 4x CPU):
  - Without the View Transitions API, a click costs 5-12 ms and no frame goes long.
  - With it, every transition's first frame runs ~50-85 ms at 4x (≤ 25 ms at 1x). The browser
    restyles the whole page (1,313 elements, 15-22 ms at 4x) when the transition starts, then
    captures. Every one of our own steps (names, classes, `data-vt`, `data-filter`) costs under
    1 ms to restyle; a bare `startViewTransition` with nothing named takes 25-60 ms to its first
    frame.
  - The burst guard keeps that to one per burst: clicks 50 ms apart p95 16.7 ms (no transitions:
    16.7), 700 ms apart (each animates) p95 9.3 ms. No long tasks either way.
  - The page's first transition also paid the browser's one-time setup. On a fresh page the first
    filter click was one task of 50-106 ms at 4x in 8 of 9 runs, and none at 1x (one 60 ms frame in
    three runs). Later clicks: none. The stress test didn't see it, because the page is warmed up by
    then. Resolved in M9d: the reorder is FLIP (Web Animations), and a first click costs at most a
    33 ms frame at 4x (8.20).
- **Break tests** (`qa/m9c/break.mjs`, Chrome and WebKit, 24/24 each):
  - fast wheel scrolling down and back up at 1440 and 390;
  - every nav link from a fresh page at 1440 and 390 (the mobile menu at 390);
  - 20 chip clicks 15 ms apart; back ×4 and forward ×4 through filter hashes, 150 ms apart;
  - resizing 1440 → 700 → 1440 mid-reflow;
  - filtering out a hovered, tilted card and back in under a still pointer; clicking a hovered
    card's tag;
  - a fresh `/#filter-python` load;
  - reduced motion (nothing hidden on load, no parallax, no transition, letters purple within 50 ms);
  - JavaScript off (all visible, no chips, tags as text, 4 cards).

  After each, 2 s later, nothing in view is mid-reveal, and no transition names, `data-vt`,
  `data-active`, inline card transforms or running animations are left, except on the card under a
  resting pointer, which is hovered. The pressed chip, `data-filter` and the shown cards agree.
- **Functional** (`qa/m9c/filter-check.mjs`, Chrome and WebKit): every chip, a card's tag,
  back/back/forward, a shared link (applied before the first paint, nothing announced), an unknown
  slug (All).
- **Shimmer** (`qa/m9c/shimmer-timing.mjs`): before, 420 ms on `--ease-in-out` after a 60 ms delay,
  the band moving from ~110 ms to ~500 ms after the pointer entered. After, 630 ms on `--ease-sweep`,
  ~90-110 ms to ~690 ms (WebKit) / ~710 ms (Chrome).
- **Contrast** (`qa/m9c/contrast.mjs`, rendered pixels, the glare's peak over each text group, the
  brightest 2%): every text color ≥ 4.5:1 on every card in Chrome and WebKit. Lowest: GitHub label
  4.87 (Chrome) / 4.92 (WebKit), shimmer endpoints 4.94-11.08, subtle 5.56. The build's model
  matches the measured title backgrounds within 0.0001 luminance.
- **Hovered card's blur** (`qa/m9c/frost.mjs`): blur on vs forced off differs by at most 3 of 255
  levels on 5 pixels at 1440 (Chrome), 4 levels on 25 pixels (WebKit). Polish 2a found why: the
  glare's blend layer hid the page from the blur, so it never blurred anything (8.8).
- **New JS**: inline scripts 4.0 → 5.7 KB gzipped (+1.7 KB: reveal, filter, the card's reflow
  listener, the glow ramp). All scripts stay inline. The home page is 45.6 → 49.7 KB gzipped.
- **Lighthouse mobile** (local production build, three runs each): before 100 / 99 / 99 performance
  (FCP 1.2 s, LCP 1.7-1.9 s, TBT 0, CLS 0); after 99 / 99 / 100 (FCP 1.2 s, LCP 1.7-1.8 s, TBT 0,
  CLS 0). Accessibility, best practices and SEO 100 before and after.

### 8.19 Tech to projects (M9d; the overlay since the Projects section milestone)
A technology leads to the projects built with it: a tech tile or a featured card's tag opens the All projects
overlay (8.21) filtered by that technology, and closing it leaves the visitor exactly where they were (Aarush's
call). From M9d to polish 2e it scrolled to the Projects section and reordered its grid (history at the end).

**What links** (`src/lib/projects.ts`, built at build time):
- `techLinks(projects)`: every technology a visible project uses, by slug (`techSlug`: `c++` → `cpp`,
  `c#` → `csharp`, lowercase letters, digits and dashes). The build fails when two spellings share a
  slug or a slug is empty.
- Tech chips (4.5) whose name has a link are buttons (polish 2b; `<a>`s until then, and still in the
  HTML for no JS), with the link arrow at rest below 768; the rest stay static. Today: Python, TypeScript,
  Java, React, FastAPI, Spring Boot, PyTorch, PostgreSQL and Docker link; since M9e Astro and Tailwind
  CSS too (Project Five, not featured); Git doesn't.
- A featured card's tags all link (the card uses them), as buttons. Experience tags stay text.

**Buttons and URL** (`Projects.astro`, `src/scripts/all-projects.ts`):
- Tiles and tags are `<button type="button">`s with `data-tech-link="<slug>"`, `aria-haspopup="dialog"`, no `href`
  and no `title` (polish 2b): hovering one shows neither the browser's link preview nor a tooltip. Both are described
  as "Opens All projects, filtered by it".
- In the HTML every tile is a plain link to `/projects/` and tags are text (no JS). On load the script swaps each
  tile's link for a button with the same attributes (classes, Astro's scope attribute, `data-tech-link`) and
  contents, minus `href`; each tag's text goes inside a button. Buttons get `cursor: pointer`.
- A press calls `open(slug, from)`: it remembers the button and sets the hash to `#all-projects?tech=<slug>`, the
  same route as "View all projects". The browser adds a history entry, so Back closes the overlay and Forward
  reopens it. The page never scrolls; the click has saved its place (8.27).
- Closing (X, Esc, the backdrop, Back): the page at the same scroll position, the hash gone, focus on that tile or
  tag with 8.21's ring rules.
- Shared links (`#all-projects?tech=<slug>`, or several: `?tech=react,stripe`) open the overlay filtered from the
  first paint (8.21). A head script in `index.astro` rewrites the older `#projects?tech=<slug>` form (`replaceState`).
  A technology no project uses is ignored; a link with only those opens every project.

What happens inside the overlay is 8.21's technology filter (`src/scripts/tech-filter.ts`).

**Retired** (Technology filter milestone): the "<Tech> first ×" pill (`TechPill.astro`), `tech-order.ts`,
`html[data-all-tech]` and the build-generated order rules. One technology came first and the rest followed in full
color; a filter now takes any number and greys the rest.

**Retired** (Projects section milestone): the section's own reorder and pill, `html[data-tech]`, the
`#projects?tech=<slug>` history entries and anchors, the scroll to the section before the cards moved, the
"All repos" row and later sections gliding along, and `cards:reflow`. 8.20 measured them.

### 8.20 Measured (M9d)
- **Stress test** (`qa/m9d/stress.mjs`): 9c's (8.18), headed Chrome 1440 × 900 at 2x, 4x CPU over CDP, a
  120 Hz display, with the filter phases replaced by:
  - `tiles`: every linked tile clicked from the Stack section 10-90 ms apart, three times over;
  - `tile-settle`: each tile once, with time to scroll, glide and light up;
  - `tag-sweep`: tags clicked while sweeping across the cards, the pill cleared mid-glide, back ×4 and
    forward ×4.

  Runs whose calibration read under 3.4x were discarded (one read 1.19x).

  | Build | Calibration | p95 frame | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|---|
  | M9d, Projects script external (run 1) | 3.78x | 9.2 ms | 33.3 ms | 2 | 0 |
  | M9d, final (run 3) | 4.07x | 9.3 ms | 40.9 ms | 2 | 0 |
  | M9d, final (run 4) | 3.47x | 9.3 ms | 41.4 ms | 6 | 0 |

  Per phase, final (runs 3 / 4), p95: reveal 16.8 / 16.9, sweep 9.2 / 9.2, cards 9.3 / 9.2, tiles
  9.2 / 9.2, tile-settle 9.2 / 9.2, tag-sweep 9.3 / 9.3, scroll 9.4 / 9.4, nav 9.2 / 9.2 ms. The worst
  frames (41 ms) are in the reveal phase, which M9d doesn't touch; tile and tag phases max out at
  17.6 ms and 25.8 ms.
- **First click on a fresh page** (`qa/m9d/first-click.mjs`, 4x CPU, five fresh pages, Long Animation
  Frames): the first tile click's worst frame is 24-34 ms; no long task, no animation frame over
  50 ms. M9c's first view transition was one 50-106 ms task (8.18).
- **Break tests** (`qa/m9d/break.mjs`, Chrome and WebKit, 20/20 each): rapid tile clicks 15 ms apart;
  clearing mid-glide, then a tag and a clear mid-glide and back; back ×4 and forward ×4; resizing
  mid-glide; a tag clicked on a hovered, tilted card; the cards moving under a resting pointer; Enter
  on a tile, Tab (lands on "Clear Python first"), Enter (focus on the heading); a fresh
  `/#projects?tech=pytorch` and an unknown slug; reduced motion (ordered 120 ms after the click, no
  glide, the highlight on/off); JavaScript off (9 tiles link to `#projects`, 3 static, tags text,
  CMS order, no pill). After each, once settled: `data-tech`, the pill, DOM order and on-screen order
  agree, no glide, highlight or `data-lead` is left, and only the card under the pointer is active.
  - The first WebKit run left a card tilted after it moved away from a resting pointer: without
    `moveBefore` the hovered card left the document and never got its `pointerleave`. It now stays
    put (8.19).
  - Playwright's `page.click` scrolls a moving element into view first, smoothly here (CSS
    `scroll-behavior`), which moved the page under the pointer mid-test; the tests click like a
    person (`mouse.click` at the element).
- **Functional** (`qa/m9d/check.mjs`, Chrome and WebKit): a tile from the Stack section, a tag,
  clear, back, back, forward, a shared link (ordered before the first paint, CLS 0), no console
  errors.
- **Screenshots** (`qa/m9d/shots.mjs`, 1440 and 390): `footer`, `mid-reorder-120ms` and `-300ms`
  (the glides paused by animation id, `tech-glide` / `tech-flash`), `pill-highlight`, `pill`,
  `cleared`; `tile-hover-1440`, `tile-focus-390`.
- **Script size**: the inline scripts went 5.7 → 6.4 KB gzipped (the reorder, the pill, the
  highlight; minus the chips and the view transition); the home page 49.7 → 50.0 KB gzipped.
  - At 5.3 KB the Projects script passed Vite's 4 KB `assetsInlineLimit` and became an external file:
    Lighthouse's FCP went 1.2 → 1.5 s (9a and 9b saw the same).
  - `astro.config.mjs` now inlines component scripts at any size (`assetsInlineLimit` as a function;
    other assets keep the default). The build's file list is unchanged from main.
- **Lighthouse mobile** (local production build, three runs each, same machine and session): main
  100 / 99 / 99 performance (FCP 1.2 s, LCP 1.7-1.8 s, TBT 0, CLS 0); M9d 99 / 99 / 99 (FCP 1.2 s,
  LCP 1.9 s, TBT 0, CLS 0). Accessibility, best practices and SEO 100 on both. Both builds' LCP
  element is the header, with the same observed render delay (57 / 59 ms). The 0.1 s is Lighthouse's
  simulated LCP, which grows with script parsed at load.

### 8.21 All projects overlay (M9e)
Every visible project in a full-screen modal over the frosted page, in Aarush's order (`allOrder`), with a filter by
technology: `src/components/Projects/AllProjects.astro` (markup, CSS), `TechFilter.astro` (the filter's controls),
`src/scripts/all-projects.ts` (opening, closing, the URL) and `src/scripts/tech-filter.ts` (the filter). Built at
build time; nothing is fetched when it opens except the lazy images. (Rewritten in the Technology filter milestone;
until then a "<Tech> first ×" pill put one technology's projects first.)

**Layout.**
- A native `<dialog id="all-projects-dialog">` opened with `showModal()`: full screen (`100dvh`), the
  dialog itself scrolls (`overscroll-behavior: contain`), the page behind is inert and held by the scroll
  lock (8.31: the body pinned in place, `scrollbar-gutter: stable`, so nothing behind shifts; the exact
  position back on close). The full height stays `dvh`: the dialog is fixed and the page can't scroll
  while it's open, so Safari's toolbar can't move under it.
  - Not `id="all-projects"`: after a fragment navigation the browser focuses the fragment's target, and
    that took focus off the close button right after `showModal()` had put it there (found in QA).
- The frost: a fixed layer under the panel, `--overlay-tint` (bg at 72% in the dark, 92% in the light; 60 and 82 until Fuller page) and `blur(--overlay-blur)`
  (16 px). The dialog's own `::backdrop` is transparent.
- A glass bar pinned to the top (`glass` at an 82% tint, bottom border), full width; its content matches the
  grid's column. From 640 one 64 px row, 16 px gaps: "All projects" (`h2`, `type-h3`, the dialog's accessible name)
  with the count (`small`, subtle, `aria-hidden`), the technology filter against the close button, and the close button
  (44 px circle, `border-strong`, accent on hover and focus like the menu's; a frosted disc, a turning X and a
  collapse on close, 8.35). Below 640 the filter has a 48 px row of its own under the title. `--ap-bar` is the bar's
  height: links and tags in the cards keep it as `scroll-margin`, so keyboard focus moving up never hides under it.
- The grid (`AllProjectsGrid`, `wide`): three 352 px columns from 1024 (`--container-overlay`: 1088 px
  plus 24 px gutters), two at 640-1023 (720 px at 768), one below 640 (358 px at 390); 16 px gaps; 24 px
  under the bar, a section gap at the end. Image `sizes` follow those columns; `loading="lazy"`. With one column the
  cards are compact (Phone layout, 4.4): a 112 px image beside the title, so at 390 today's two are 300 and 360 px tall and fit
  one 844 px screen (`featured` cards, with their large image, are on the home page only).
- /projects (no JS) uses the same grid in the page column (two columns, 24 px apart since Wide layout), with `h2` card titles under
  its `h1`.

```
1440                                                        390
┌──────────── glass bar, sticky ──────────────┐            ┌── bar ───────────────┐
│ All projects 8        [Filter by tech ⌄] (×) │            │ All projects 8   (×) │
├─────────────────────────────────────────────┤            │ [Filter by tech ⌄]   │
│frost │ card │ │ card │ │ card │      frost │            ├──────────────────────┤
│      └──────┘ └──────┘ └──────┘            │            │ ┌──────────────────┐ │
│      ┌──────┐ ┌──────┐   1088 px column    │            │ │ [img] title, role│ │

with four or more chosen:  All projects 8   [React ×] [TypeScript ×] [Stripe ×] [Supa░   (×)
scrolled to the end:       All projects 8   ░ript ×] [Stripe ×] [Supabase ×] [Python ×]  (×)
```

**Open and close.**
- Open: `showModal()`, then, once the closed state is styled, `data-state="open"`. The frost fades in over
  `--open-fade` (`--dur-slow`, 420 ms); the projects (`data-ap-cut`) fade in over the same and rise `--overlay-rise` (24 px)
  over `--open-rise` (`--dur-slow-out`, 546 ms); the cards on the first screen (`data-enter`, six at most) rise 16 px
  (`--reveal-card-rise`) and fade in over `--open-rise`, one `--stagger` apart from one stagger in. All
  `--ease-out`; done by ~790 ms with six cards (1440), ~630 ms with two (390). (240 and 420 ms until Smooth entrances; Aarush: slightly
  slower. The frost is 90% there at 140 ms, not 80.)
  - **The title bar doesn't arrive: the page's header turns into it** (Smooth entrances, Aarush). It's the close's title bar played
    backwards (below; `turnBar(true)`, each part's share mirrored), quicker: `--turn-time` (`--dur-base-out`, 312 ms): the links and Resume roll out, the name
    turns into "All projects", the filter rolls in, the X's ring grows and its strokes draw last. The bar itself never moves;
    until then it faded in and rose with the projects.
  - While it turns (`data-turning`) the frost stays off the bar's place, so the header shows. Then it slides in behind the bar's glass
    over `--dur-base`, and only after that does the header get its contents back. Switched on at once it changed the bar by 3 of 255 levels in a
    frame. The close slides it out the same way in its first fifth.
  - Closed mid-open, the bar turns back from where it is. A shared link opens with the bar in place, no turn. Reduced motion: at once.
  - Measured (`qa/smooth-entrances/open.mjs`, `open-body.mjs`, `open-video.mjs`; three engines, 1440, 700 and 390): the bar never moves, title and name
    never add up to less than 85%, focus is on the X from the start; `open-body.mjs` compares the body and the bar with an
    earlier build; layout shift 0.
  - The turn's clock starts with the first frame. WebKit starts a Web Animation at the last frame before the click, so after the work of
    opening the menu 85% of the turn was over before any of it was drawn; the script sets `startTime` there.
  Fixed in Smooth entrances: the cards' rise wasn't playing in any browser. Their starting style was never applied before the
  open one (only the panel's was read), and after a real click WebKit measured them a page's scroll too low, so none was marked
  (`qa/smooth-entrances/enter-cards.mjs`).
- Close (Smooth entrances, Aarush; a fade until then): two parts that end together, over `--exit-time` (`--dur-slow-out`, 546 ms). Then
  `close()`.
  - **The projects go up like a blind.** The menu's bottom edge rises from the bottom of the screen to the title bar on `--ease-lift`: a
    little slow at first, then steadily faster, no snap. Below the edge the page is there, sharp. The cards drift up 32 px meanwhile
    (`--exit-drift`, `--ease-sweep`), slowly, and are cut off at the edge.
  - **The blur** rides on the edge (`.ap-veil`): full at the edge, none a quarter of the screen higher up (`--veil`, halfway from
    the bottom to the middle). Four layers of `backdrop-filter` (2, 5, 12, 28 px), each starting further down behind a gradient mask, so it
    builds up evenly. It runs 48 px past the edge (`--veil-tail`), which softens the edge itself. It never covers the title bar
    (`.ap-veil-port` ends below it) and isn't there at all while the menu is open.
  - **The title bar turns into the page's header,** which is right behind it (opening plays this backwards): same height, same type. First the X un-draws and its ring goes
    (8.35). Then the title rolls up and out as the name rolls in, both sliding the 40 px between their places at 1440 (0 from 1024 down);
    the filter rolls out, and the links, Resume and the menu button roll in one after another; the bar's glass fades to
    the header's (`turnBar()` in all-projects.ts, Web Animations; times are shares of `--exit-time`). Title and name never add up to less than
    85%, so the bar is never empty. Below 768 the X's ring stays put: the page's menu button has the same one, in the same place.
  - **One number** moves the blind: `--exit` (0 to 1), a registered property that the frost, the list and the blur each run with the same
    timing. A number never goes to the compositor, so every part is on the same frame: their edges are never more than 1.5 px apart.
  - The bar's glass is its own box (`.ap-bar-glass`), so it can fade without what's in the bar. The list alone is cut (`data-ap-cut`,
    `clip-path`; `--above` and `--below` from the script): a clip around the bar too switched its blur off in Chrome.
  - WebKit stops drawing masked blurs while what holds them is translated, so there the blur moves by `top`. Chrome would count that as
    layout shift after Back, so everyone else gets `translate`. Firefox gets two layers instead of four: they cost it a third
    of its frames on a large screen.
  - `overflow-anchor: none`: scroll anchoring nudged a scrolled list as the close started.
  - It ends on its own `transitionend`. A timer is only there for a close that never runs: it waits for one a busy phone started late.
  - To change it: `--exit-time`, `--veil` and `--exit-drift` (AllProjects.astro), `--ease-lift` (tokens.css), and the shares in `turnBar()` for the
    title bar.
  - Measured (`qa/smooth-entrances/close.mjs`, `reopen.mjs`, `close-video.mjs`, `close-perf.mjs`; eight projects, three engines, 1440, 700
    and 390; the X, Esc, Enter, the backdrop and Back; the list scrolled, at its end, filters chosen): the edge only rises, is under 30% of the
    way at half time and never faster than 2.5x its average; the page keeps its place to the pixel, focus returns, nothing is left behind,
    layout shift 0. At 1440 @2x Chrome draws 48-67 frames at 120 Hz (66 without the blur), Firefox 27-28 (38). WebKit's and Firefox's
    screenshots leave background blur out: check them by video.
- Reopened mid-close (Back then Forward), it comes back down with the list where it was, over `--dur-slow`, and the title bar turns back; closed again on
  the way, it turns around. Reduced motion: no rise, stagger or blind; opens and closes at once.
- A shared link opens it from the first paint (an inline script after the dialog, `data-instant`): its chips in the
  link's order, the row at its width and faded, the cards in their order and colors, the tags marked. CLS 0.
- The cursor glow fades out while it's open (`html[data-overlay]`), so nothing moves under the frost.

**URL, history, focus.**
- "View all projects" always opens it with no filter: closing resets it, and one is never carried over from last time
  (Projects section milestone). It's a link: `/projects` without JS, `#all-projects` with it (`aria-haspopup`,
  `aria-controls`). The browser adds the history entry; `hashchange`/`popstate` open or close the
  overlay to match the URL. Back closes it, Forward reopens it with its filter; copy link and a new tab open it
  directly.
- The URL holds the choice: `#all-projects?tech=<slug>,<slug>`, in the order chosen, replaced (not pushed) on every
  change, so the link is always shareable and Back still closes.
- X, Esc (the dialog's `cancel`) and a click on the backdrop (the empty area around and below the grid,
  where the press also started; not the gaps between cards, the bar or the scrollbar) close it through
  one path: `history.back()` when the page opened it, or the hash dropped with `replaceState` when the
  visitor landed on it, so closing never leaves the site. If the browser closes the dialog itself (a
  second Esc it won't let us cancel), the `close` event does the same bookkeeping.
- With the filter's checklist open, Esc and a press outside its controls (the empty part of its row included) close
  only the checklist; the next one closes the overlay. The X always closes the overlay.
- Focus: the close button (`autofocus`), so a screen reader hears "All projects, dialog" first. The
  modal keeps Tab inside. On close, focus goes back to what opened it: "View all projects", a tech tile or
  a featured card's tag. Opened from the page, the page never moves. Only a visitor who landed on the overlay's URL
  has "View all projects" scrolled to the middle of the screen under the fading frost first (the `landed` flag).
  - The close button's focus ring (and, since polish 2f, its hover look) shows only after a keyboard
    open. `showModal()` focuses it, and WebKit rings every script focus, so after a pointer open the
    script focuses it again with `focus({ focusVisible: false })`, or marks it `data-quiet-focus` where
    the option isn't read (polish 2f; until then WebKit showed the ring after any open).
  - The ring on "View all projects" after closing follows how it was closed (polish 2d): a keyboard
    close (Esc, Enter or Space on the X) shows it, so keyboard users see where they are; a pointer
    close (click or tap on the X or the backdrop) shows none and the button rests in its normal colors.
    Browser Back counts as the visitor's last input. Focus returns with `focus({ focusVisible })`
    after a `blur()` (`close()` may already have put focus there, with Chrome's ring from the X).
    Browsers that don't read the option (older WebKit rings every script focus) get
    `data-quiet-focus` instead: no ring (not even the browser's own) and no `interact:` focus style
    until the next key press or blur.

**Cards (lite).** `ProjectCard lite`: the lift, the accent ring, the glare fading in at its resting spot
(30% across, 15% down, as keyboard focus shows it), the GitHub and Live demo fills and arrow nudges,
the touch press. No tilt, magnet, title grow or shimmer, image zoom, tag lift, metric or stars motion
(M10a), parallax or hover blur, and no script. Keyboard focus inside plays the same. Ids are prefixed `all-`.

**Technology filter** (`TechFilter.astro`, `src/scripts/tech-filter.ts`; Aarush's design).
- *Nothing chosen*: one "Filter by tech" button (32 px tall, 44 px to a finger, `border-strong`, `chevron-down`; accent
  on hover and focus). Every card in `allOrder`, in color.
- *The checklist* drops 12 px under it, its right edge on the button's (the full column below 640): 336 px, `surface`
  (solid: glass inside the bar's glass can't blur the page), `radius-lg`, `--shadow-overlay`, scrolling past
  `min(24rem, 60dvh)`. Every technology a visible project uses, by name, in two columns of 44 px checkboxes; a ticked
  one takes the section's blue at 14% and a check. It stays open while ticking. With something chosen, a foot row has
  "Clear all" and "Done".
- *Matching*: a project matches when it uses any of the chosen technologies. Matches come first, then the rest, each
  group in `allOrder`. Nothing is hidden: the rest turn grey (`data-dim`: `grayscale(1) opacity(.55)` on
  `.card-body`, `filter` and not `opacity`, which a later scroll fade owns), and one is back in full color while it's
  hovered (fine pointer) or has focus inside.
- *Chips*: each chosen technology, in the order chosen, takes the button's place (32 px pills, the section's blue at
  50% into the border, an ×; "Remove <Tech>"). The button comes back, fading in, when the last one goes. From 640 the
  row sits against the X, 16 px from it, so a new chip pushes the others left; below 640 it starts at the column's
  left edge. Removing one slides the others into its place.
- *From the fourth chip* the row's width is fixed at three and a half chips (`--row`), whatever is added: the fourth
  fades out halfway (`--fade`, a mask), before the X, with the gap kept. The row scrolls sideways (touch, trackpad, a
  mouse wheel over it) and fades on whichever sides have more. A narrow screen that can't fit three fades sooner.
- *Tags*: while nothing is chosen, a card's tag (`data-all-tech-link`, a button) starts the filter with its technology,
  lights the matches up (`[data-card-flash]`, 1.87 s) and moves focus to its chip. While a filter is on, tags are
  disabled and the chosen ones are marked (`data-on`: the card's accent, text in `text`).
- *Motion*: the cards glide (FLIP, Web Animations on `transform`) and change color together, over `--dur-slow-out` on
  `--ease-entrance`; the matches pass over the others (`data-lead`). A scrolled overlay goes to its top first. A choice
  mid-glide starts from where everything is, position and color. Chips slide with `translate` and enter with `scale`,
  so neither cuts the other short. Reduced motion: instant.
- *DOM order* follows the screen, for Tab and screen readers; `data-order` on each `<li>` is its build order.
  `moveBefore` (Chrome, Firefox) keeps hover, focus and running fades on a moved card. Without it (Safari) the focused
  element gets focus back, and every card holds the color it had while the boxes are read, then fades on from it.
- *Keyboard*: Tab, Space and Enter do everything. Tab past the checklist's end closes it. Removing a chip moves focus to
  the next one, else the one before, else the button; closing the checklist, to the first chip or the button. A
  focused chip scrolls clear of the row's fades.
- *Screen readers*: a polite live region says "3 of 8 projects use Python, React, or Stripe", or "Showing all
  projects".
- *Cost*: the motion tokens are read once per choice, before any write; the overlay's cards have no blur of their own
  (8.8). Only all-projects.ts imports tech-filter.ts, so it's in Projects.astro's one inline script (8.12).
- On the page, a tile or a featured card's tag opens the overlay filtered by its technology (8.19).

**Buttons.** "View all projects" (Button, secondary, new `grid` icon drawn in-house) and "View all repos"
(FillLink `outline`: a `border-strong` pill resting in the text color, GitHub's green fill, label and
outline on hover or focus, arrow nudge; accessible name "View all repos on GitHub (opens in a new
tab)"). Without JS "View all projects" stays a link to /projects.

**Without JS**: no overlay; "View all projects" and every tech tile go to /projects; the section shows the featured
projects; tags are text.

### 8.22 Measured (M9e)
- **Break tests** (`qa/m9e/break.mjs`): 39/39 in Chrome, 36/36 in WebKit (its Tab skips links, so the
  keyboard case is Chrome's). Rapid opening and closing (Esc 10-140 ms after each open, X mid-open);
  Back closes, Forward opens, back/forward ×8 40 ms apart (history never grows); `/#all-projects` and
  `/#all-projects?tech=pytorch` fresh (open at the first rAF, pill right, CLS 0, Esc drops the hash and
  stays on the site, "View all projects" on screen and focused); resizing 1440 → 700 → 390 → 1024 → 1440
  mid-open (columns 3/2/1, no overflow); keyboard only (Enter opens, focus on the X, 40 Tabs never
  leave the dialog, Enter on a tag, Esc returns to the opener with its ring); the accessibility tree has
  one dialog named "All projects", modal, and none of the page; JavaScript off (/projects with all five,
  Astro's tile to /projects, TypeScript's to #projects, four cards in the grid); reduced motion (no
  translate or entrance, transitions 0.01 ms); rapid tiles ending on an extras-only technology, clearing
  under a hovered pulled-in card mid-glide; a tag inside the overlay from 1200 px down (scrolls to the
  top, URL replaced, history unchanged), clear, then Back closes. After each: the dialog, URL, flags and
  scroll lock agree, nothing of the entrance or the glides is left, both lists' DOM order matches the
  screen.
- **M9d's break tests** on the new grid (`qa/m9e/break-9d.mjs`, Project Five counted as an extra): 20/20
  in Chrome and WebKit.
- **Touch** (`qa/m9e/touch.mjs`, 390): tap opens it with focus on the 44 × 44 X, scrolling stays in the
  overlay (the page doesn't move), tap X closes it in place.
- **Overlay scroll** (`qa/m9e/scroll-perf.mjs`, 4x CPU, wheel through all cards and back, twice): 1440
  p95 9.3 ms, max 9.4 ms, nothing over 20 ms (the page itself in the same run: p95 16.8, max 40.9); 390
  the same.
- **Stress test** (`qa/m9e/stress.mjs`: 9d's plus an `overlay` phase: open, wheel through it, sweeps
  across its cards, a tag from halfway down, clear, Esc, X, four rapid open/close; headed Chrome
  1440 × 900 at 2x, 4x CPU):

  | Run | Calibration | p95 | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|---|
  | 2 | 3.47x | 10.1 ms | 50.3 ms (overlay) | 19 | 0 |
  | 3 | 3.24x (under the 3.4x bar) | 9.3 ms | 50.8 ms (overlay) | 21 | 1 (52 ms, first open) |
  | 4 | 3.37x (under the 3.4x bar) | 9.3 ms | 59.2 ms (overlay) | 22 | 1 (56 ms, first open) |

  Other phases match 8.20 (p95 9.2-10.2 ms; reveal 16.8). The overlay phase's slow frames are its opens
  and closes.
- **Opening cost** (`qa/m9e/first-open.mjs`, `open-cost.mjs`, `open-loaf.mjs`, 4x CPU): the first open on
  a fresh page is one task of 51-53 ms in 3 of 5 runs (under 50 in 2) and a 72-80 ms frame. Most of it is
  `showModal()` itself, 26-29 ms: `show()` (no inert page) takes 9-11 ms, so making the page inert is
  ~17 ms, and a dialog opened once before takes 14 ms. The overlay's own script is ~4 ms of layout
  reads (a first build alternated reads and writes, forcing extra restyles; the first frame was 82 ms). Later opens: one 34-41 ms frame;
  closes: one 23-25 ms frame. At 1x the first open's task is ~13 ms.
- **Contrast** (`qa/m9e/contrast.mjs`, rendered pixels, hovered lite cards, brightest 2% behind each
  text): Chrome, lowest GitHub label 5.37, subtle 5.95, every other text higher; the bar's title 19.6,
  its count 6.99. WebKit (its screenshots skip the frost's blur, so the page behind is sharp: a worst
  case) GitHub 5.08, count 4.79.
- **WebKit rendering**: its screenshot API leaves out `backdrop-filter` in the top layer (the mobile
  menu's glass looks sharp too, headless or headed); its video shows the frost blurred
  (`qa/m9e/webkit-video.mjs`, `webkit-video-open-*.png`).
- **Lighthouse mobile** (local production build, three runs each, same session): main 99 / 100 / 100 / 100
  (FCP 1.2 s, LCP 1.8-1.9 s, TBT 0, CLS 0); M9e the same (LCP 1.8-1.9 s). /projects 100 / 100 / 100 /
  100 (it was 98 accessibility until the card titles became `h2`, heading order).
- **Size**: the home page 50.6 → 56.1 KB gzipped (the overlay's five cards, the grid's hidden extra, the
  scripts); inline module scripts 6.3 → 8.0 KB gzipped. Every script stays inline.
- **Screenshots** (`qa/m9e/`, 1440 and 390, Chrome; `webkit-` copies): `buttons-*`,
  `buttons-repos-hover-1440`, `buttons-all-hover-1440`, `buttons-repos-focus-390`, `opening-80ms-*`,
  `opening-200ms-*`, `opening-400ms-*` (transitions paused), `open-*`, `scrolled-*`, `card-hover-*`,
  `card-link-hover-1440`, `card-focus-390`, `tag-mid-*`, `tag-landed-*`, `mobile-touch-open-390`,
  `mobile-touch-scrolled-390`, `projects-page-*`, `probe-astro-1440` (the grid with Project Five pulled
  in), `webkit-video-open-*`.

### 8.23 Project metrics (M10a)
Up to three results per project card, replacing the single impact line (a yellow number, then muted
text). Files: `src/data/metric-types.ts` (the types, their icons and labels, the detection rules),
`src/components/Projects/ProjectMetrics.astro` (markup, look, motion) and the new glyphs in `ui/Icon`.

**Data.** A project's `metrics`: a list of 0-3 rows, each `text` (what the card shows) and an optional
`type`. The form-friendly rules, for M10b's Pages CMS: a row with no text is dropped (an empty form
row), an empty `type` means `auto`, a number in `text` reads as text, a fourth row fails the build
("At most 3 metrics") and so does an unknown type (the message lists the options). In a CMS form it's
a list of two fields, the type a dropdown of `metricTypeOptions`.

**Types.** One line each in `metric-types.ts`, the only place to change an icon. Any icon in `ui/Icon`
works there; the motion belongs to the icon (`ProjectMetrics.astro`), so it comes along.

| Type | Icon | Screen-reader label | Hover motion (by icon) |
|---|---|---|---|
| `users` | `live-dot`, the only green one | Users | pulse: a ring every 1.6 s for as long as the card is on |
| `percent` | `trending-up` | Percentage | rise: 1 px right and 2 px up, held |
| `speed` | `zap` | Speed | flicker: opacity 1, .25, 1, .55, 1 |
| `time` | `clock` | Time | tick: the hands sweep once around |
| `money` | `dollar` | Money | flip: a coin turn (`rotate: y 360deg`) |
| `downloads` | `download` | Downloads | drop: the arrow drops 3 grid units into the tray, held |
| `other` | `bar-chart` | Result | bars: each dips to half height and back, 40 ms apart |
| (any other icon) | | | lift: 2 px up, held, like the tags |

**Glyphs.** Drawn for the site on the set's 24 px grid, 1.75 stroke, round caps and joins, like the
map pin (no icon package). `ui/Icon` now takes a list of paths and draws each as its own `<path>`, so
a part can move alone: the clock is face + hands, the download arrow + tray, the chart one path per
bar, and the live dot a filled 9-unit circle over a copy of itself (the pulse ring). The star's points
sit around (12, 12.89) so its box is centered on the grid, and it turns around that point.

**Auto-detection.** At build time (`metricType()`, called by ProjectMetrics), only for `auto`: the
first rule that matches the text picks the type, and none means `other`. An explicit type always wins.
1. users: the whole words users, active, MAU(s), DAU(s), any case
2. percent: `%`
3. speed: `ms` after a digit or as a word, lowercase only so "MS" isn't one; faster, latency
4. money: `$`, `€`, `£`
5. time: hour(s), hr(s), minute(s), min(s), saved
6. downloads: download(s), install(s)

The brief listed them in type order; the one change is money ahead of time, so "$1,200 a year saved"
is money. "40% faster load time" is `percent` (the `%` rule comes first); `type: speed` gives it the
bolt. `qa/metrics/detect.mjs` runs 34 cases.

**Look.** 12 px under the summary, a row that wraps (16 px between metrics, 4 px between lines). Each
metric: a 14 px icon in a box as tall as the text's line (20 px), so it centers on the first line,
6 px, then the text in `small` (14/20, one step below the card's `body`). Icon and text are
`--color-metric`, the same for every type, except the users dot in `--color-live` (color system: the icon is the card's
`--card-accent`, 8.4, and `--color-metric` is gone; the text is `text-subtle` since the card text tiers). A `<ul
role="list">`; the icon is `aria-hidden`, and a visually hidden "<label>: " goes before the text
("Users: 120 weekly active users"), as the hero does with "Location:", so the icon and its color are
never the only signal.

**The live dot's pulse.** Still at rest. While its card is on (hover or keyboard focus), the ring (the
icon's first path) grows from the dot to 2.5× (`--ease-out`) while it fades from 60% to 0 (linear, so
it stays visible as it spreads), once every `--dur-live-pulse` (1.6 s), from the metric's delay until
the card turns off, when the ring is dropped at once. Never under reduced motion. The PR's first
version pinged three times (4.8 s, inside WCAG 2.2.2's five seconds) when the card appeared; Aarush
asked for the pulse on hover only. A pulse the visitor starts and stops by hovering isn't content that
"starts automatically", so 2.2.2 doesn't apply.

**Hover motion** (8.15 C14). The card's on state (fine-pointer hover, or keyboard focus inside) starts
each icon's motion with the tags at `--card-delay-tags` (160 ms), one `--stagger` (40 ms) per metric.
- Held (rise, drop, lift) follow the card's `--on` and in/out timing like the tags: `--card-fast` in
  after the delay, fast-out back with no delay.
- One-shots (flicker, tick, flip, bars) run `--dur-slow` (420 ms), linear for the flicker and
  `--ease-in-out` for the rest. Their keyframes are named by `--metric-anim`, which the on state copies
  from each metric's `--metric-motion` and is `none` at rest, so leaving drops them at once, like the
  title shimmer.
- The pulse is the same mechanism with two keyframes (`metric-pulse-grow`, `metric-pulse-fade`, so the
  grow and the fade can ease differently), repeating.
- Only transform (`translate`, `rotate`, `scale`) and opacity. Lite cards (All projects), touch and
  reduced motion: no motion.

### 8.24 Measured (M10a)
- **Hover timing** (`qa/metrics/hover.mjs`, every frame from `pointerenter`, 1440): the first metric
  moves at 164-166 ms in Chrome and 170-183 ms in WebKit, the second 33-51 ms later (with three metrics,
  before the stars moved out, the third at 249 / 266 ms). Keyboard focus plays it too. The stars' star
  (`qa/metrics/stars-twinkle.mjs`) starts at 65 ms in Chrome, 72 in WebKit, and stays still on a lite
  card and under reduced motion. One second after leaving or blurring: no transform
  and no running animation on any icon. A lite card, reduced motion and a touch tap: nothing moves.
- **Pulse** (`qa/metrics/pulse.mjs`, Chrome and WebKit): after the card's reveal, no animation and the
  ring at opacity 0; hovered 3.6 s it's on its third ring; 100 ms after leaving it's gone; keyboard
  focus pulses too; All projects and reduced motion: none.
- **Stars row** (`qa/metrics/stars-row.mjs`, a three-line test title at 320, 390 and 1440): the stars stay
  centered on the first line (14 px down a 28 px line), 25-33 px from the title at rest and at least
  14.8 px while it's grown.
- **Contrast** (`qa/metrics/contrast.mjs`, the glare's peak on the metrics, text and icons hidden,
  brightest 2% behind each): metric text at least 10.93 (Chrome) / 10.96 (WebKit), 4.5 needed; the
  live dot at least 9.20 / 9.31, 3 needed.
- **4x CPU** (`qa/metrics/cpu.mjs`, headless Chrome, five sweeps over every card): no long tasks and no
  long animation frames, the same as main.
- **Lighthouse mobile** (local production build, three runs each, same session): main 99 / 100 / 100 /
  100 (FCP 1.2 s, LCP 1.9 s, TBT 0, CLS 0); M10a the same, before and after the stars moved out.
- **Size**: the home page 56.3 → 58.6 KB gzipped (the icons' inline SVG, twice per metric: the grid
  and All projects, and the CSS); /projects 22.7 → 24.2. No new JS.
- **Screenshots** (`qa/metrics/`, 1440 and 390): `grid-rest-*` (the cards at rest, stars by the titles),
  `stars-long-title-*`, `live-dot-*` (the ring mid-pulse), `motion-*-t150` / `-t200` (before the stars
  moved out) (one-shots paused 150 / 200 ms in, held ones landed;
  390 by keyboard focus), `card1-on-*`, `icons.png` (the glyphs big and at 14 / 16 px).

### 8.25 Measured (polish 2a: glass cards)
- **The blur works** (`qa/polish-2a/blur-check.mjs`, the card's content hidden so only the glass is
  sampled, the sharpest 1 px step over the card, glass vs its `backdrop-filter` forced off): featured
  card with the lit grid behind 3.0 vs 31.3 (1440) and 3.3 vs 26.3 (390); hovered and tilted 2.0 vs
  32.0 / 36.0; education tile 3.3 vs 27.7 / 3.0 vs 33.0; All projects cards 3.3-3.7 either way (the
  page behind is already frosted, nothing sharp to blur). Before the `.card-body` split the featured
  card read 33 with the glass on. WebKit (`webkit-video.mjs`, video frames: its screenshot API leaves
  out every `backdrop-filter`, not only the top layer's) 4.0 vs 30.7.
- **Stress test** (`qa/m9e/stress.mjs`, the current form of 9c's: headed Chrome 1440 × 900 at 2x, 4x
  CPU; main served from a worktree in the same session):

  | Build | Calibration | p95 | max | frames > 20 ms | long tasks > 50 ms |
  |---|---|---|---|---|---|
  | main, run 1 | 3.42x | 9.3 ms | 58.2 ms | 22 | 55 (overlay) |
  | main, run 2 | 3.00x | 9.2 ms | 57.8 ms | 20 | 54, 53, 53 (overlay) |
  | main, run 3 | 3.33x | 9.2 ms | 58.3 ms | 25 | 55, 50 (overlay) |
  | polish 2a, run 1 | 4.10x | 9.2 ms | 58.3 ms | 27 | 58 (overlay) |
  | polish 2a, run 2 | 3.12x | 9.2 ms | 225.1 ms (one sweep frame, no long task) | 19 | 55 (overlay) |
  | polish 2a, run 3 | 3.46x | 9.2 ms | 66.3 ms | 25 | 59, 52 (overlay) |
  | polish 2a, run 4 | 3.12x | 9.2 ms | 66.6 ms | 25 | 73, 52 (overlay) |

  p95 stays 9.2 ms, far under 20, in every phase but the reveal scroll (16.3-16.8 on both builds).
  Every long task is in the overlay phase, on both builds: the overlay's first open on a fresh page
  (M9e logged it at 52-56 ms). The glass doesn't change it:
  - `qa/polish-2a/open-ab.mjs` (6 open/close cycles per fresh page, 3 pages, twice per build): the first
    open is a 50-58 ms task on main (51, 51, 58, 58, 52, 52) and on polish 2a (54, 54, 50, 56, 51, 51);
    no later open goes over 50 ms on either.
  - `qa/polish-2a/first-open.mjs`, five fresh pages: polish 2a 50-55 ms, polish 2a with every glass
    blur forced off 51-56 ms (two under 50).

  So the glass keeps blurring at rest on every card; the IntersectionObserver fallback wasn't
  needed. The 225 ms frame came once in four runs and didn't come back in run 4's sweep (max 9.4 ms).
- **Contrast** (rendered pixels, brightest 2% behind each text, text hidden):
  - Featured cards (`qa/polish-2a/contrast.mjs`, 9c's on the visible grid, the pointer and so the
    glare's peak and the cursor glow over each text): shimmer colors 5.08-11.46 (main 4.93-11.01),
    GitHub label 5.20-5.27 (main 4.91-5.00), subtle 5.83-5.94 (main 5.50-5.68), every other text higher.
  - All projects (`qa/m9e/contrast.mjs`): text 16.26, muted 11.20, subtle 5.95, GitHub 5.37, demo 9.38.
  - Education tile (`qa/polish-2a/edu-contrast.mjs`, the cursor glow under each text): lowest 6.23
    (1440) / 6.18 (390), the date in `text-subtle`.
  - The shimmer model (`qa/polish-2a/model.mjs`): violet → pink 4.68 / 4.66 (violet / pink cards), aqua
    → blue 5.40, orange → rose 5.27, all under the rendered values.
- **Layout** (`qa/polish-2a/boxes.mjs`): the education tile's and every card's, surface's, frame's,
  title's, tag's and link's box, and the page height, are identical to main at 1440, 768 and 390.
- **Break tests**: `qa/m9e/break.mjs` 38/39 on both builds (the one failure, JavaScript off on
  /projects, looks for `h3` titles where the page has `h2`: the test, not the site), `break-9d.mjs` all
  pass.
- **Screenshots** (`qa/polish-2a/`, Chrome, `shots.mjs`, `before-` from main and `after-`, at 1440, 768
  and 390): `edu-rest`, `edu-grid` (the pointer on the tile), `cards-rest`, `cards-hover` (the first card),
  `cards-grid` (the pointer in the gap beside the first card, nothing hovered), `overlay-rest`,
  `overlay-hover`; `webkit-grid-{on,off}-1440.png` (video frames).

### 8.26 Measured (polish 2b: tech tiles without link previews)
Chrome and WebKit, local production build. Scripts in `qa/polish-2b/`.
- **Functional** (`check.mjs`, Chrome 1440 and 390, WebKit 1440, all pass):
  - 11 tile buttons and 13 tag buttons, `type="button"`, no `href`, no `title`, no `<a>` left,
    `cursor: pointer`, described by the hint.
  - React from the Stack section adds one history entry and lands at the section's top (64 px). The
    cards come first in the DOM and on screen alike, and the pill shows.
  - React again adds no entry, scrolls back and lights the cards up again.
  - A tag on a card works the same way.
  - Back, Back, Forward, Forward restore each choice, and the second Back restores the Stack scroll
    position.
  - Clear goes to `#projects`.
  - Enter and Space on a focused tile: focus goes to the heading, then Tab goes to "Clear <Tech> first".
  - An overlay tag replaces the URL (history length unchanged), and Back closes the overlay.
  - No console errors.
- **JavaScript off** (`nojs.mjs`, Chrome and WebKit): 11 tile links (9 to `#projects`, Astro and
  Tailwind CSS to `/projects`), no buttons, tags plain text, no `title`; a tile click lands on
  `#projects` at 64 px. **Reduced motion**: the scroll is instant, and the order applies within
  250 ms with no glide.
- **Focus** (`focus.mjs`, `mouse-ring.mjs`): tiles keep the 2 px ring and the cyan border, and the
  arrow nudges 2 px below 768. A tag's ring is on the chip. A mouse click leaves no ring anywhere.
- **Break tests**: 9d's grid tests (`m9e-break-9d.mjs`, M9e's with the selectors loosened from
  `a[data-tech-link]` to `[data-tech-link]`) all pass in Chrome and WebKit. The overlay's
  (`m9e-break.mjs`) pass 38/39 in Chrome and 35/36 in WebKit. The one failure is the known test bug
  from 8.25: it looks for `h3` titles on `/projects`.
- **Screenshots** (`shots.mjs`, `before-` from main, `after-` from this branch; 1440 and 390):
  `tiles-rest`, `tiles-hover` (React), `tags-rest`, `tags-hover` (the first card's second tag).
  `diff.mjs`: all eight pairs are identical (max channel difference 0). Plus `after-tile-focus-*`,
  `after-tags-focus-*` and `after-heading-focus-1440`.

### 8.27 Scroll and URL behavior (polish 2b2)
Where the page opens, and what the URL and history hold. One inline head script in `Base.astro`
(every page), plus one rule in `global.css`.

**Restoration is ours.** `history.scrollRestoration` is `manual` for good. Chrome decides a reload's
restoration from the history entry as it was before the reload, so a `manual` set while leaving or
loading comes too late. The script saves and restores positions itself instead:
- Each history entry keeps its scroll position in `history.state.scrollY`, never in the URL. It's saved
  (`replaceState` with no URL, only when it changed) on every click (capture phase, so before a tile or
  link adds an entry) and on `pagehide`. Never while scrolling (polish 2b3, 8.31): when scrolling stops
  (150 ms) the position is only remembered in memory, by the entry's Navigation API key
  (`navigation.currentEntry.key`), and `pagehide` keeps that list in `sessionStorage`
  (`scroll:entries`). Browsers without the Navigation API still write the state when scrolling stops,
  except when the scroll came from a touch.
- `pagehide` also keeps it in `sessionStorage` (`scroll:<url>`): WebKit can bring an entry's state back
  empty after a Back from another page.
- Back/Forward within the page (`popstate`) put the entry's position back at once: the remembered one
  for its key first, else its state. While the menu or the overlay holds the page, the scroll lock's
  position moves instead (8.31). A `popstate` during a click is left alone (polish 2j): a link to the
  fragment already in the URL (the header name's `#top` a second time, a nav link to its own section)
  fires one too, and WebKit keeps the entry, so its saved position undid the link's scroll (the name
  scrolled to the top only every other click). Back/Forward never runs inside a click.
- The hold below runs once per page load, from the head script: no resize, `pageshow` or
  `visualViewport` handler starts it again.

**Where the page opens**, by the Navigation Timing API's `type`:

| Load | Opens at |
|---|---|
| Reload (`reload`), with or without a `#fragment`, however fast or often | The top |
| Fresh visit with a `#fragment` (`navigate`; a shared or nav link from another page) | The target, under the header, at once (no glide) |
| Back/Forward from another page (`back_forward`) | Where it was left (state, else sessionStorage); from the browser's cache, as it was |
| Fresh visit without a fragment | The top (the browser's default) |

- The scroll is held on that spot every frame until the page has loaded, fonts aren't loading and it
  has stayed put for 10 frames (2 s at most after load, 10 s overall). Instant (`behavior: 'instant'`),
  so the page's smooth `scroll-behavior` doesn't glide it.
- A wheel, touch (`touchstart` or `touchmove`), key or pointer press stops the hold at once: the
  visitor's scroll always wins.
- A reload never reads anything saved, so a reload mid-hold, or ten in a row, starts over at the top.
- On a reload, `html[data-scroll-hold]` gives the `:target` a 100000 px `scroll-margin-top` until the
  hold ends, so the browser's own scroll to the fragment (WebKit starts it ~25 ms after load, smoothly)
  aims above the page and ends where it starts. No frame shows the page anywhere but the top.
- A `?tech=` filter in the URL survives a reload: the head script in `index.astro` still applies it
  from the first paint (8.19), and the pill shows. Only the page's scroll differs: it stays at the
  top. Only a fresh visit scrolls to the projects.
- `#all-projects` (with or without `?tech=`) reopens the overlay on reload from the first paint (8.21);
  the page behind is at the top and never moves.

**The URL** changes only when the visitor asks: a nav link, a tile or tag (push), clear (push), an
overlay tag or clear (replace), opening and closing the overlay. The scroll-spy and the nav color wave
(8.9) never write to it; scrolling only saves `scrollY` into the current entry's state.

**Why** (the bug): with the browser's restoration, a stale `#projects` or `#projects?tech=` in the URL
made WebKit scroll to the fragment on every reload (978 px at 1440, about halfway), and the position
was then saved and restored on each later reload. A quick double reload could drop Chrome's saved
position and fall back to that fragment scroll too (inferred; Playwright's Chrome didn't reproduce it).
The Inter swap above moved those landings 24 px (production WebKit landed at 1002).

### 8.28 Measured (polish 2b2)
Chrome and WebKit, 1440 and 390, local production build. Scripts in `qa/polish-2b2/`.
- **Before** (`diagnose.mjs`, `storm.mjs`, logs `diagnose-*.txt`): WebKit landed at 978 on every
  reload with `#projects`, `#projects?tech=react` or `#experience` (412) in the URL, double reloads at
  50-600 ms included, and stayed there. Chrome landed at 0 in every case Playwright could drive, but
  reloading after a nav link (978) lost the position (0), while a reload at 1500 without a hash kept it.
  No script of ours scrolled or focused on load; the scroll-spy wrote no history in a full sweep; no
  layout-shift entries; every image has dimensions.
- **After** (`reload-test.mjs`, all pass in both engines at both widths):
  - 10 reloads from `#projects?tech=react`, 4 of them interrupted 60-300 ms in, 3 after scrolling down:
    `scrollY` is 0 in every frame of each settled load, React stays first (URL, first card, pill),
    CLS 0.
  - Reloads with `#projects` or no hash after scrolling to 1700: 0 in every frame.
  - `#all-projects` reloaded twice: the overlay open, the page behind at 0 in every frame.
  - A fresh visit to `#projects?tech=react` or `?tech=typescript`: the section's top at 64 px (the
    header), reordered, pill shown, CLS 0.
  - A wheel during the hold: the page follows it and the hold ends.
  - Fonts delayed 400 ms: CLS 0 and `#projects` never moves.
  - Tile, Back, Forward: the Stack position, then the projects. Back from `/projects`: 1500, where it
    was left.
  - A wheel sweep down and up: no URL writes.
- **Regression**: polish 2b's `check.mjs` (Chrome and WebKit, 1440 and 390) all pass; `nojs.mjs` as
  before; the M9e overlay break tests 38/39 (Chrome) and 35/36 (WebKit) and 9d's grid tests all pass,
  as on main (the one failure is the known `h3` test bug, 8.25).
- **Lighthouse** mobile (two runs): 100 in all four categories, FCP 0.9 s, LCP 1.9 s, CLS 0, TBT 0.

### 8.29 Measured (polish 2c: nav color wave)
Chrome and WebKit, local production build. Scripts and captures in `qa/polish-2c/` (`before/`, `after/`).
- **Trace** (`trace.mjs`): every nav letter's color sampled each frame, through a scroll down every
  section and back up at reading pace, the same at 600 px per 16 ms, and nav clicks both ways (hero →
  Experience → Stack → Experience → Projects → Stack → Projects → Experience). For each wave: the order
  letters cross halfway, the speed between the first and last, letters moving the wrong way.
  - Before: the drains ran against the travel (Experience → hero drained left to right; Experience →
    Stack drained Experience right to left), 1-2 letters out of order in most waves, and the speed
    changed from item to item (0.36 px/ms within a label, 1-2.8 across).
  - After, at 1440 (Chrome and WebKit) and 768: every wave runs in the travel direction, drain then
    fill, 0 letters out of order, 0 moving the wrong way, 0.77-0.83 px/ms throughout. Settled:
    Experience ↔ Projects 264-281 ms, Projects ↔ Stack 213-232, Experience ↔ Stack 339-353, the hero
    in or out 175-186. Fast scrolling: every redirect continues from the letters' current colors
    (0 moving the wrong way); the items it skips stay unlit.
- **Space-time plots** (`kymo.mjs`, `kymo-*.png`): letter x across, time down; after, each wave is one
  straight diagonal edge across both items. **Frames** (`frames.mjs`, `after/frames/`): every wave,
  animations slowed 20×, the nav clipped every ~7.5 ms of animation. **Videos**: `before/` and
  `after/*.webm`.
- **Break tests** (`break.mjs`, all pass in Chrome and WebKit): 9a's ten clicks 12 ms apart (only the
  last current, every letter on its color, no wave flag, animation or `will-change` left; no letter
  moves more than 0.54 in a frame); fast wheel scrolling down and up at 1440 and 390 (the current item
  matches the 40% line); resizing to 700 mid-wave and back; reduced motion (a click and the hero exit
  swap instantly, the hover preview too); JavaScript off. New: a click Experience → Stack and back plays
  one wave and Projects never lights (peak 0.000); redirects mid-wave at 0.1× speed move no letter more
  than 0.072 a frame; a boundary parked on the line and nudged ±16 px twelve times switches nothing, and
  60 px past it switches once.
- **Performance** (`perf.mjs`, 4× CPU, wheel sweep and six clicks, A/B against main): p95 frame 9.2 ms
  on both, the same 3 frames over 20 ms, no long tasks.
- **Round 2, items crossed light in passing** (Aarush's request after the first preview; `round2/`:
  videos, `kymo-*.png`, `frames/`): on Experience ↔ Stack, Projects lights fully (peak 1.00 on every
  letter), letter by letter in the travel direction, and ends unlit; the trace reads "drain, then
  pass, then fill" with 0 letters out of order or moving the wrong way in Chrome and WebKit at 1440 and
  768. Experience → Stack settles at 384-392 ms, Stack → Experience at 337-353. `break.mjs` passes in
  both engines (test 6 now requires the pass; the reduced-motion check looks at the nav only, since the
  header's 0.01 ms glass-tint transition could be caught running). 4× CPU: p95 9.3 ms, no long tasks.

### 8.30 Measured (polish 2d: no stuck outline after closing the overlay)
- **Cause**: WebKit treats every script `focus()` as `:focus-visible`, so returning focus to "View all
  projects" after a click or tap on the X or the backdrop drew the 2 px accent ring and the `interact:`
  accent border and label. Chrome did the same after a keyboard open closed with the mouse, because it
  carries the X's ring over to the next script focus. Nothing else stuck: every ring was already
  `:focus-visible` only, and every hover rule on buttons and links already needed `(hover: hover)`
  (`interact:`, `(hover: hover) and (pointer: fine)`, Tailwind 4's `hover:`). The GitHub calendar's
  days (section 4, M7) keep their plain `:hover` outline and `:hover`/`:focus` tooltip: they aren't
  buttons or links, the ring there is `:focus-visible`, and a tap focuses the day and shows its tooltip
  anyway.
- **Close tests** (`qa/polish-2d/close-focus.mjs`, 1440/768/390, nine ways to open and close: mouse
  X, mouse backdrop, mouse then Esc, tap X, tap backdrop, keyboard then Esc, Enter on X, Space on X,
  keyboard open then mouse X): main 24/27 in Chrome, 12/27 in WebKit; now 27/27 in both, and 27/27 in
  both with `focusVisible` hidden from `focus()` (`FALLBACK=1`, the `data-quiet-focus` path). Focus is on
  the button after every close.
- **After a pointer close** (`qa/polish-2d/after-key.mjs`): Tab moves on to "View all repos" with its
  ring; a key press on the button itself brings its ring back (natively for non-modifier keys, on any
  key with the fallback).
- **M9e's overlay break tests** (`qa/polish-2d/break-9e.mjs`: `qa/m9e/break.mjs` with two stale
  selectors updated, polish 2b's tag buttons and /projects' `h2` card titles): 39/39 in Chrome, 36/36 in
  WebKit (keyboard Esc still returns to the opener with its ring).
- **Screenshots** (`qa/polish-2d/`): `<before|after>-<chrome|webkit>-<scenario>-<width>.png`, the
  button after each close; `after-fallback-*` for the fallback path.

### 8.31 Scroll behavior and viewport units (polish 2b3)
Native scrolling is never touched, with one exception since Eased wheel scrolling: on devices with a mouse or
trackpad, Lenis eases the wheel (8.53). Touch, keys, the scrollbar, find-in-page and nav links are the browser's own.
No other script scrolls while the visitor does, none focuses or writes history then, and the page's height never
changes once it has loaded.
- **No scroll snapping, no `content-visibility`** anywhere. `scroll-margin-top` (the header's height on
  `[id]`, the pin on sections, more on links and buttons so tabbing backwards never hides one, 8.52) is the only scroll offset (on phones the sections' is 16 px less, so they land as before polish 2m;
  2.5). `html { scroll-behavior: smooth }` (no reduced motion) only affects
  scrolls the visitor asks for (nav links, tiles); every scroll of ours passes `behavior: 'instant'`.
- **Viewport units.** Sections size to their content, with one exception since Pinned sections (8.52): from 1024 px
  wide and 640 tall, the room under a section's content is `clamp(8rem, 20svh, 12rem)`, in `svh` so it never changes
  as a toolbar moves. Below 1024 no layout depends on the viewport's height: a phone whose toolbar crosses 640 px
  mid-scroll only starts or stops pinning, and nothing moves. The body's
  minimum height (a short page, 404) is `100svh`, the small viewport (Safari's toolbars shown), which
  never changes as the toolbar collapses or expands. The menu and the overlay are fixed, full-screen
  `dialog`s in `100dvh`: the page is locked while they're open, so the toolbar can't move under them.
- **Constant page height.** The entrances (8.39) move blocks with `translate` only, so
  no layout changes; the footer wordmark, the page's last box, is the one whose rise would hang below
  the page and add 16-20 px of scroll height until it lands: its wrapper clips it (`overflow-y: clip`).
  Every image has width and height; the page waits for its fonts (2.4).
- **History while scrolling**: none. Positions are remembered by Navigation API entry key (8.27).
- **Scroll-driven keyframes write both ends** (`from` and `to`), as the parallax's do. With only `to`, WebKit
  (Safari 26) drew the reading-progress bar (removed in Wide layout, 4.0) from the base value at the square of
  the progress (36% down showed 13%, 60% showed 36%) and flipped to the right value for single frames as a
  scroll started: it lagged and jumped back, "to random places".
- **The scroll lock** (menu and overlay, `window.scrollLock` in Base.astro's head script, CSS in
  global.css):
  - `hold()`, just before `showModal()` (and in the inline script that opens a shared `#all-projects`
    link at the first paint): ends a wheel glide and stops Lenis (8.53), stores `scrollY`, sets `html[data-scroll-lock]` and `--scroll-lock-y`. The
    html is `overflow: hidden` with `scrollbar-gutter: stable`, and the body is `position: fixed`,
    `inset-inline: 0`, `top: -y`: pinned exactly where it was, the iOS-safe way (`overflow: hidden`
    alone can let iOS Safari scroll or rubber-band the page). The sticky header and titles stay where they are.
    Not in Firefox, which turns `position: sticky` off inside a fixed body (the header left the screen behind the
    overlay): there the html's `overflow: hidden` holds the page by itself (Pinned sections).
  - Scroll-driven animations (the first card's parallax image, 8.17) are paused first, where they are
    (`getAnimations()`, only those on a scroll or view timeline). (`--scroll-lock-progress`, which held the
    progress bar's place, went with the bar in Wide layout.)
  - `release()`: on every close (X, Esc, backdrop, a menu link, Back, the 768 px switch; the menu's as it starts to roll
    up, Phone layout): drops the
    attribute and scrolls back to exactly the stored y, instantly, in the same task, has Lenis measure the page again
    and start (8.53), then resumes the paused animations. A menu link releases before the browser starts its scroll to the section.
  - `moveTo(y)`: while locked, moves the page behind (Back/Forward's restored position; the overlay
    landed on from a shared link brings "View all projects" to the center as it closes).
  - Clicks and `pagehide` while locked save the locked position, not 0.

### 8.32 Measured (polish 2b3)
iPhone emulation (390 x 664, DPR 3, touch), Playwright WebKit and Chrome, local production build. Scripts
in `qa/polish-2b3/`. Playwright's WebKit is desktop WebKit: it has no iOS momentum scrolling or Safari
toolbar, so flings are touch events plus per-frame native scrolling (WebKit) or CDP touch scroll
gestures (Chrome), and the toolbar is the viewport going 664 <-> 750 px tall mid-fling.
- **Before** (`diagnose.mjs`, logs `diagnose-*.txt`):
  - On a fresh load the page was 4830-4834 px tall and shrank to 4814 as a fling reached the footer
    (the wordmark's reveal). The scroll position was pulled back with it: up to 20 px in one step in
    WebKit, 6-8 px a frame in Chrome. Reloads and Back/Forward (no reveals) didn't do it.
  - `history.replaceState` ran at every pause in a scroll, 9 times per slow drag with rests: mid-gesture
    on touch. Its effect on iOS's own scrolling can't be measured here; it was the only call reaching the
    browser while scrolling.
  - Nothing else moved: no snapping, `content-visibility`, viewport-sized section, unsized image or
    font swap; no element's layout depends on the viewport's height; no resize handler scrolls; the
    reload hold stops at the first touch.
- **After** (`fling-test.mjs`): fast and slow flings down and up, from fresh loads (reveals live), after
  a reload and from a shared `#experience`, with the toolbar moving mid-fling: `scrollY` never steps back
  more than 2 px going down (worst 0.0) nor forward going up; the document height is 4814 in every frame;
  no `scrollTo`, `scrollBy`, `scrollIntoView`, `focus`, `replaceState` or `pushState` during any fling.
  All pass in WebKit, in Chrome and in WebKit with the Navigation API hidden (`FALLBACK=1`). Main fails
  16 (WebKit) and 14 (Chrome) of the same checks.
- **Progress bar** (round 2, after Aarush saw "the scroll bar" still jump at the start of every scroll on
  his iPhone; `bar-probe.mjs`, `bar-start.mjs`, `bar-variants.mjs`, painted width from screenshots):
  before, WebKit painted p² at rest (0.361 → 0.131, 0.602 → 0.364, 0.843 → 0.713) and, as a scroll began,
  flipped between p² and p (0.164 → 0.41 → 0.19); Chrome was exact. An explicit `from` keyframe (or `scale`
  or `scale3d`) makes WebKit exact; after: within 0.002 of the progress at rest and in every step.
  `fling-test.mjs` now also checks, every frame of every fling, that the bar sits on the progress (max off
  0.000) and never moves against the fling between toolbar moves (a toolbar move changes the scroll range,
  so the progress itself moves): all pass in WebKit, Chrome and `FALLBACK=1`.
- **Lock** (`lock-probe.mjs`, WebKit and Chrome, 390 and 1440): with the menu (390) or the overlay open,
  every section heading, the header, the progress bar and the parallax image stay where they were;
  X, Esc, a menu link (lands on its section under the header), Back, Forward then Esc give back the exact
  `scrollY`; the overlay landed on from `#all-projects` closes with "View all projects" on screen and
  focused.
- **Regression**: 2b2's `reload-test.mjs` all pass (WebKit 390, Chrome 1440); 2d's `close-focus.mjs`
  27/27 in both engines; the overlay break tests 39/39 (Chrome) and 36/36 (WebKit); 2c's nav wave trace
  in order with no wrong-way letters in both. Full-page captures at 1440, 768 and 390 (reduced motion)
  match main's text and boxes exactly; a few anti-aliased edge pixels differ (the 390 ones between two
  runs of main too). The 404 matches pixel for pixel.

### 8.33 The grid always shows four (polish 2e; replaced)
**Replaced by the Projects section milestone** (Aarush): the section shows the featured projects only, four at
most (4.4); a technology opens the overlay instead of reordering the section, and "View all projects" always opens every
project (8.19, 8.21). The overlay's own "<Tech> first ×" pill, which this section describes too, went in the
Technology filter milestone. Gone with it: `gridDefault`, `gridFor`, the hidden extra cards, "View all N <Tech> projects",
the section's pill and announcements, and the choice shared with the overlay. The rest of this section is history.

The Projects section shows exactly four cards, filtered or not (fewer only when fewer than four projects
are visible). One technology choice holds for the grid and the All projects overlay. Replaces 8.21's
"On the page" bullet and the overlay's choice of its own.

**Which four** (`src/lib/projects.ts`, at build time):
- No choice (`gridDefault`): the featured projects by `featuredOrder`, filled from the rest in `allOrder`
  when fewer than four are featured, cut to four.
- A technology (`gridFor`): every visible project in `allOrder` (the All projects order set in Pages
  CMS), the ones using it moved to the front, each group keeping `allOrder`; the first four.
- The grid holds every visible project: the default four, then the rest in `allOrder` (`data-extra`,
  hidden), each `<li>` numbered (`data-card`). The build writes each technology's four as CSS
  (`html[data-tech="python"] [data-cards]>li[data-card="5"]{display:list-item;order:2}`, everything else
  hidden while a technology is chosen) and as JSON on the list (`data-orders`), which the script reads,
  so the first paint and the script agree.
- The overlay shows every project: that technology's first, then the rest, both in `allOrder`.

**"View all N <Tech> projects ↗"** while more than four visible projects use the choice:
- Under the grid, centered: `type-small`, `text-muted`, `ui-link` (a capsule focus ring, 12 px side padding) (link-hover color on hover and focus),
  the arrow nudging (8.10), a 44 px tall target. 12 px under the grid and 12 px (with the buttons row's
  24 px) above the buttons, so its text sits centered in the gap. Nothing shows otherwise, so the
  section's layout is unchanged.
- A link to `#all-projects?tech=<slug>` (`aria-haspopup="dialog"`): opens the overlay with the choice;
  focus comes back to it on close (to "View all projects" when it has gone).
- It rises in like an arriving card and sinks out like a leaving one; the buttons row and everything
  after glide with the cards (same FLIP). A shared link shows it from the first paint (inline script).

**Swaps** (8.19's FLIP, `tech-order.ts`; not View Transitions, which M9d removed, 8.17):
- Staying cards glide to their new places (`--dur-slow`, `--ease-out`, `--stagger` apart).
- Arriving cards rise 16 px (`--reveal-card-rise`) and fade in (`--dur-slow`, `--ease-out`, from half of
  `--dur-base`).
- Leaving cards fade out and sink 16 px (`--dur-base-out`, `--ease-in-out`): the reverse of an arrival
  (Aarush's pick; until 2e they faded in place). They leave the flow first (absolute, where they were),
  so the grid never holds more than four in its layout, in any frame. A choice mid-sink continues from
  the card's current opacity and position.
- Transform and opacity only. Reduced motion: instant swaps, no highlight fade (8.19).

**One choice everywhere** (URL: `#projects?tech=<slug>` for the section, `#all-projects?tech=<slug>` for
the overlay):
- Tiles and tags on the page push `#projects?tech=<slug>`, scroll to the section and swap, as in 8.19.
  Every tile applies its technology to the grid (9e's "a technology only non-featured projects use opens
  the overlay" rule is gone; with JS no tile opens the overlay). Without JS a tile none of the default four
  uses still links to /projects.
- With a choice, "View all projects" links to `#all-projects?tech=<slug>`: the overlay opens with the same
  order and the "<Tech> first ×" pill next to its X.
- In the overlay, a tag (URL replaced, as before) or the pill's × changes the choice everywhere: the grid
  under the frost swaps at once, without motion or announcement (the overlay's own live region speaks).
- Closing (X, Esc, backdrop, Back) keeps the choice: the page's history entry it returns to takes it,
  URL included (`#projects?tech=<slug>`, or `#projects` once cleared; `replaceState`, no scroll). A
  visitor who landed on the overlay gets `#projects?tech=<slug>` instead of a bare URL.
- Back and Forward: each page entry restores its own choice; an overlay entry opens with its URL's.
- A shared `#projects?tech=` or `#all-projects?tech=` link sets both lists before the first paint.

**Announcements** (the section's polite live region): "Showing the first 4 Python projects" (more than
four), "Showing the 4 Docker projects" (exactly four), "Showing 3 Astro projects first" / "Showing 1 React
project first" (fewer), "Showing the featured projects" (cleared). The overlay keeps "Showing 2 Python
projects first" and "Projects back in the usual order".

**Kept**: `featuredOrder` and `allOrder`, the pill's look, the cards' glides and highlight, the overlay's
X, Esc, backdrop and Back, focus (8.21, polish 2d), reduced motion, the no-JS fallbacks.

### 8.34 Measured (polish 2e)
Local production build, Chrome and Playwright WebKit, 1440 and 390. Scripts in `qa/polish-2e/`. Four
throwaway projects (`fixtures.sh add|remove`, never committed) give Python 6 projects, Docker 4, Astro 3,
React 1 and Git 0.
- **Acceptance** (`check.mjs`, 34 checks per run): 34/34 in Chrome and WebKit at 1440 and 390. Each
  checks, once settled, that `data-tech` and `data-all-tech`, both lists' DOM and on-screen order, both
  pills, the "View all N" link, the openers' URLs, the hash, the overlay and the scroll lock agree, with no
  glide or leaving card left. Cases: the default; Git (static tile; `#projects?tech=git` dropped); tiles
  for 1, 3, 4 and 6 projects; the grid pill's clear; a swap sampled every frame (never more than four
  cards in the flow); "View all projects" with Python (overlay reordered, pill shown), X keeps it; the
  link opens it, the overlay pill clears everywhere, X then shows the featured four; a tag in the overlay,
  then Esc and the backdrop keep it; Back/Forward through page and overlay entries, then ×4 each way 40 ms
  apart; 10 tiles 15 ms apart and grid tags mid-glide; shared `#projects?tech=python` and
  `#all-projects?tech=python` (Esc keeps it); reduced motion (no glides); keyboard (Enter on a tile, Tab
  to the link, Enter opens, Esc returns focus to the link with its ring).
- **Leaving in place** (`leave-pos.mjs`): leaving cards and the link start their sink exactly where they
  were (0.0 px off) in Chrome 1440 and WebKit 390. The first build lost the link at once: Tailwind's base
  hides `[hidden]` with `!important`, so `hidden` is lifted while it sinks.
- **Real content** (`before-after.mjs`): the Astro tile (only Project Five, not featured): main showed
  five cards (Five, One, Two, Three, Four), now four (Five, One, Two, Three); `before-` and
  `after-astro-1440/390.png`. JavaScript off: the featured four, no link, Astro's tile to /projects,
  TypeScript's to #projects.
- **Regression**: polish 2d's `close-focus.mjs` 27/27 in Chrome and WebKit.
- **First tile click** (`first-click.mjs`, 9d's with the tiles as buttons; 4x CPU, headed Chrome, seven
  fresh pages): no long task; worst frame 25-41 ms (8.20: 24-34 ms), one run's first click 49 ms; every
  tile afterwards at most 17 ms.
- **Screenshots** (1440 and 390): `01-default`, `02-tile-<tech>-<count>`, `03-more-link` (and `-hover`,
  1440), `04-cleared`, `05-mid-swap-150ms` (glides paused 150 ms into a Python → Docker swap),
  `06-overlay-python`, `07-closed-kept`, `08-overlay-cleared`, `09-closed-after-clear`,
  `10-shared-projects-python`, `11-more-link-focus`.

### 8.35 The overlay's X (polish 2f)
The All projects close button (`[data-ap-close]` in `AllProjects.astro`, its script in
`all-projects.ts`), every width. The mobile menu's close button is unchanged. The filter's chips (8.21) have a plain
× and none of this. With the filter's checklist open, Esc closes that first, without the press or collapse.

**Markup.** The same 44 px circle (`border-strong` ring, accent on hover and keyboard focus), pinned in the
bar, "Close all projects". Inside: a frosted disc (`.ap-close-disc`, behind the X: the faux frost's
`--frost-tint`, `--frost-sheen` and `--frost-highlight`, without its grain or shadow), and the X as Icon
`close-center`: the same 24 px X drawn as four half strokes from the center out, so each can un-draw
toward the center (dash 9, gap 12; each half is 6√2 ≈ 8.49 long).

**Hover and keyboard focus** (fine-pointer `:hover`, or `:focus-visible` without `data-quiet-focus`, as
`interact:`): the disc fades in, the X and the ring turn `--color-accent`, the X turns 90° and grows to
1.15 (1.08 until polish 2h). In at `--dur-base` with `--ease-out`, back at `--dur-base-out` with
`--ease-in-out` (the `--io-*` timing); since polish 2h the turn and the grow run together over `--dur-slow`
on `--ease-spring` (back over `--dur-slow-out`), so the turn visibly eases and settles (8.38). The X is
symmetric, so the turn shows only while it moves.

**Close** (a click or tap on the X, Enter or Space on it, Esc):
1. Press: `data-x="press"` holds the button at `scale: .88` (`:active` does too, so a held press shows at
   once), at `--dur-fast` with `--ease-out`.
2. Collapse: `data-x="collapse"` un-draws the four half strokes toward the center (`stroke-dashoffset`
   0 → 9.5, which stops short of leaving a dot) while the X turns 45° more (`transform`, on top of its
   hover turn), over the first 40% of the close on `--ease-in-out`. Then the ring shrinks to .6 and
   fades (below 768 it only fades: the page's menu button has the same ring there). The menu's close (8.21) starts at the same moment.
- The press shows for 0.4 × `--dur-fast` (60 ms; 90 until Smooth entrances) before the collapse, counted from when the X went down: a
  click (or Space) held that long collapses at once on release; Enter, Esc and a quick tap wait up to
  60 ms. Closing never waits longer.
- A second click, Esc or key during the press does nothing more. Reopened mid-collapse (Back, then
  Forward), the X redraws; once closed, it resets at once (hidden).
- The backdrop and browser Back close without the press; the collapse always plays (Smooth entrances).
- Touch: no hover look (the `interact:` media gate, and the quiet focus after a tap open, 8.21); a tap
  plays the press and the collapse.
- Reduced motion: no turn, scale, press or un-draw; the colors and the disc change at once, and the
  overlay closes at once (no wait).

Only `transform` (`scale`, `rotate`, `transform`), `opacity`, the X's `color` and the strokes'
`stroke-dashoffset` animate. The size, the pinned position, the label and the focus handling (8.21,
polish 2d) are unchanged.

### 8.36 Measured (polish 2f)
Local production build, Chrome and Playwright WebKit. Scripts in `qa/polish-2f/`.
- **Acceptance** (`check.mjs`, 22 checks): 22/22 in Chrome and WebKit. Rest after a mouse open (no
  look), 44 px and the label; hover (disc 1, accent, 90°, 1.08) and leave (back to rest); a held press
  (.88) dragged off (no close, back to 1); a mouse click (collapse and the overlay's close together,
  ≤ 100 ms after the press); keyboard open (ring and look), then Enter, Space and Esc (collapse ~90 ms
  in, with the close; the opener's ring after); tap open (no look), tap close (≤ 100 ms, no ring after);
  reduced motion (accent, no turn or scale, no collapse, closes at once).
- **After open** (`probe-focus.mjs`): click, tap and keyboard opens in Chrome and WebKit, and WebKit with
  `focusVisible` hidden (`FALLBACK=1`): the look and ring after a keyboard open only; the next key
  brings the ring back. Main showed WebKit's ring and accent X after every open.
- **Rapid** (`rapid.mjs`): ten opens and closes in a row, 60 and 250 ms apart, for the X, Esc, Enter on
  the X, a tap on the X and a double click plus Esc; then ten closes reopened mid-collapse by Forward.
  22/22 in Chrome and WebKit: closed with no `data-x`, `data-state`, `data-overlay`, scroll lock or hash
  left, and the next open shows the X whole with no transition running.
- **Contrast** (`contrast.mjs`, rendered): the accent X on the hovered disc 5.23:1 (the disc's
  brightest pixel `#1d1d1b`), at 1440 and 390.
- **Regression**: polish 2d's `close-focus.mjs` 27/27 in Chrome, WebKit and the WebKit fallback; M9e's
  break tests (`qa/polish-2d/break-9e.mjs`) 35/41 in Chrome and 32/38 in WebKit, the same six failing on
  main (`break-9e-main.mjs`, main on :4324): expectations from before polish 2e (a landed overlay closing
  to a bare URL, a grid of five), which 8.33 changed on purpose. None involve the X.
- **Screenshots** (`shots.mjs`, Chrome, 1440 and 390): `<before|after>-<rest|hover|focus>-<width>.png`,
  `after-collapse-<40|150|300>-<width>.png` (transitions paused that many ms into the collapse, the
  overlay held open) and `after-collapse-touch-*-390.png` (a tap); `bar-*` are the full bar; `sheet.png`
  puts them side by side.

### 8.37 Project colors (polish 2g)
A project's Accent, Shimmer start and Shimmer end each pick one of: **Auto: match cover image**, **Image
color 1-5**, a **preset** by name, or **Custom hex**; the shimmer fields also offer **Match accent**.
How the card applies the colors (glare, ring, tags, the shimmer's band, 8.15), every animation and the
GitHub and Live demo fills are unchanged. Any hue is allowed now (Aarush's pick): M9b kept greens,
blues and yellow out of the accents, but the accent never colors the links or the metric text, so they
keep their meaning (since the color system it colors the metric icons, which are decorative; the users
dot keeps `--color-live`).

**Presets** (`tokens.css`, the one list: the schema, the CMS dropdowns via cms:check and
/preview/colors read the names from it). 18, round the hue wheel from violet; the 12 new colors
(blue was already a shimmer color) are OKLCH picks. Each clears 4.5:1 on the card. As shimmer
text over its own glare indigo is under 4.5 on the tinted card, so there the build lightens it, with a warning. Nearest pair ΔE OK .064 (orange, coral).

| Preset | Hex | OKLCH | On the card | Glare |
|---|---|---|---|---|
| Violet | `#a884ff` (accent) | .70 .18 295 | 5.83 | 7% |
| Indigo | `#7c8cff` | .68 .17 275 | 5.55 | 7% |
| Blue | `#52a9fe` (accent-2) | .72 .15 250 | 6.66 | 6.5% |
| Sky | `#71c8ff` | .80 .11 238 | 8.97 | 4.5% |
| Ice | `#a8ebfb` | .90 .07 214 | 12.54 | 3% |
| Cyan | `#00d6e7` | .80 .14 205 | 9.26 | 5% |
| Teal | `#31c3b5` | .74 .12 185 | 7.55 | 6% |
| Aqua | `#35dcab` (accent-3) | .80 .15 168 | 9.42 | 4.5% |
| Mint | `#79f29f` | .87 .16 152 | 11.81 | 3% |
| Lime | `#abf051` | .88 .20 130 | 12.05 | 3% |
| Sunflower | `#fbd530` | .88 .17 95 | 11.53 | 3% |
| Amber | `#f9ad26` | .80 .16 75 | 8.68 | 5% |
| Orange | `#ff8709` | .74 .18 56 | 6.86 | 7% |
| Coral | `#ff8162` | .74 .16 35 | 6.74 | 7% |
| Rose | `#fe626c` | .70 .19 20 | 5.65 | 7% |
| Pink | `#f35fc0` (accent-4) | .70 .21 344 | 5.67 | 7% |
| Orchid | `#dc81f0` | .74 .18 320 | 6.64 | 7% |
| Lavender | `#c8b7ff` | .82 .10 295 | 9.18 | 4% |

"On the card" is against the model's brightest card background before the glare, `#221c21` (8.15's
model: black, the glow's brightest spot through the blur, the sheen's 7% corner, white grain).
Tangerine and Magenta from the brief were left out: orange and pink already are those colors.

**Image colors** (`src/lib/image-palette.ts`, sharp only). `scripts/image-colors.mjs` runs in prebuild
(and `npm run colors`) and writes five raw colors per cover to `src/data/image-colors.json`
(git-ignored, keyed by image path with a SHA-1 of the file; `src/lib/card-colors.ts` extracts again
when an entry is missing or stale). The image is scaled to 100 px, opaque pixels bucketed at 4 bits per
channel and merged into clusters closer than ΔE .05. Each role scores clusters covering at least 1% of
the image on OKLCH lightness (weight 6), chroma (3) and share (1), within its range:

| # | Role | L (min, target, max) | C (min, target, max) |
|---|---|---|---|
| 1 | Most vibrant (Auto) | .45, .65, .85 | .08, .22, .40 |
| 2 | Dominant | the biggest cluster | — |
| 3 | Light vibrant | .70, .84, .97 | .06, .18, .40 |
| 4 | Dark vibrant | .15, .38, .55 | .06, .18, .40 |
| 5 | Muted | .30, .60, .85 | .015, .05, .09 |

A role with no cluster in range is derived from color 1 at the role's target lightness, so there are
always five; 3-5 never repeat 1 or 2. Each is then lightened in OKLCH (hue kept, chroma reduced only
where the sRGB gamut ends) just enough for 3:1 on the card. The 1% floor keeps antialiased edges (a
yellow-green fringe between a yellow and a cyan area in testing) from winning a role.

**Contrast, enforced at build time** (`src/lib/card-colors.ts`):
- Accent: 3:1 on the card (WCAG 1.4.11; it's the ring and the tags' borders). Presets and image colors
  already have it; a custom hex is lightened if needed.
- Glare (the rule since Fuller page): the largest 0.5% step, 7% at most, that keeps 4.5:1 for the card's gray text and for GitHub's green label, each
  where it sits on the card. The label is green only while the pointer is on it, so for a bright color it gives way at 3%; the gray text never does. The
  presets' tokens hold the same values. Before, the rule put the label on the card's brightest corner at 4.75:1; with the card's own tint under the
  glare that left almost nothing.
- Light theme: a very vivid pick is calmed first (OKLCH chroma .19 at most), then darkened until the accent has 6:1 on cream (4.5 until Fuller page).
- Shimmer: both colors to 4.5:1 on the hovered title's brightest background (with the card's glare),
  then, while the OKLab band between them still dips, both a little lighter (.05 steps) until every
  frame has 4.5:1.
- A pick that changes prints `[colors] warning: "<title>" (src/content/projects/<file>) <field>: <choice>
  <picked> is <ratio>:1 ...; using <hex>`. Auto and Match accent adjust silently: they mean "this hue, as
  light as the use needs", and a default shouldn't warn on every build. /preview/colors shows every
  adjustment as picked → used.
- cms:check: the three dropdowns' options and labels must match `project-colors.ts` and the presets;
  a hex must be `#RRGGBB`; Custom hex needs its hex field. The schema repeats the last two.

**/preview/colors** (`src/previews/colors.astro`; dev, local and Vercel preview builds only, noindex,
not in the sitemap): per project the cover, the five image colors (found → as used, with ratios), the
three colors in use with their choice, the glare and the band's lowest ratio, and a live sample card
(the real ProjectCard; hover or focus plays the shimmer); then every preset by name.

### 8.38 Easing curves (polish 2h)
Every transition, keyframe animation and Web Animations call uses a curve from 8.5, picked by role.
Durations, effects and reduced motion are unchanged. The one change in effect is the press: .98 → .97
(Aarush's pick), so the spring release shows.
- **Site 3, measured** (Chrome 1440, real hover): links and rows use `transition: all` with Tailwind's
  `cubic-bezier(.4,0,.2,1)` (150 / 300 / 500 ms). The CTA sweep is tweened in JS: ~320 ms in,
  accelerating (about a cubic ease-in, 14% done at half time) and stopping dead; leaving, it rises out
  through the top, decelerating, over ~270 ms. There is no press scale. Our fills keep its acceleration
  (`--ease-in-out`) and add the settle that its sweep lacks.
- **Presses**: the `press` utility (`scale: .97` on `:active`, motion-safe) pairs with `press-timing`, a
  `ui-timing` whose first curve is `--press-ease`. That is `--ease-spring` everywhere and `--ease-out` on
  `:where(:active)`, which the pressed element's ancestors match too, so a pressed card's surface inherits
  it. So `scale` goes first in a pressed control's transition list (`transition-[scale,color] press-timing
  press`). `press-timing` is a separate utility because Tailwind emits `press` before `transition-[...]`,
  whose default timing would then win. The overlay X keeps its .88 press and own timing (8.35).
- **Fills** (Resume sweep, FillLink `.brand-copy`, the email border) are `--ease-in-out` both ways at the
  in/out durations. The email's right end keeps `--ease-out` in; its wait on the way out (55% of
  slow-out) was measured on the ease-in-out out path, which hasn't changed.
- **Pops**: `--ease-spring` on the press release, the email's copy icon (via `--pop` while grown) and the
  overlay X's 90° turn and grow. The X reads `--io-pop`, a fifth `--io-*` value: `--ease-spring` while
  the link or button is hovered, focused or pressed, `--ease-in-out` at rest, so it pops out and eases
  back. The X's `[data-x]` states set it to the press and collapse curves.
- **Arrows bounce** (Aarush, polish 2h follow-ups): every link arrow still rests 2 px up and right, but
  gets there on `--ease-bounce` through `--io-bounce` (the `--io-pop` pattern): it shoots out to
  ~4.5 px and bounces back 2.5 px, like the X's swing; the spring's 10% overshoot was 0.2 px and didn't
  show. On the way: a 3 px rest with a 1.33x, then a 1.65x bounce (~5 px peak); Aarush wanted the
  original rest and only the bounce more pronounced, so the rest is 2 px again and the curve peaks at
  2.25x. That was `cubic-bezier(0.2, 4.4, 0.4, 1)` at first, which Aarush found linear and jagged: it
  moved ~2 px in its first frame and came back at a near-constant 0.25 px a frame. A cubic-bezier can't
  overshoot that far smoothly, so `--ease-bounce` is a `linear()` curve of two sine halves (out, easing
  into a rounded peak at 38%; back, an S-curve into the rest). At 60 Hz its first frame is 0.93 px and
  its per-frame step never changes by more than 0.19 px (`pops.mjs` checks both). At the 5 px peak
  nothing clipped it (`qa/polish-2h/arrow-peak.mjs`: both Resume pills, GitHub,
  LinkedIn, a card's Live demo). On FillLink and
  ResumeButton the arrow runs at 0.8x the fill (`--arrow-time: calc(var(--io-slow) * 0.8)`: 336 ms in,
  437 ms out), a little quicker than the fill. A link without a fill keeps 150 / 195 ms. (Tried and
  dropped: the arrow at the fill's full 420 ms on the spring, then a 150 ms pop delayed to the fill's
  end.)
- **The X's turn** (Aarush, polish 2h follow-up): at `--dur-base` the spring put 90° into the first
  ~90 ms and read as linear, so the turn and the grow (now 1.15, was 1.08) share `--x-turn`
  (`--dur-slow` in, `--dur-slow-out` back) and the pop curve. The disc, colors and the collapse keep
  their timing.
- Measured (`qa/polish-2h/pops.mjs`): the GitHub arrow is past 2.5 px at 50 ms, peaks at 4.50 px at
  ~130 ms, is back to 2.9 px at 250 ms and settles at 2 px at 336 ms (the fill ends at 420); the X reaches 61° at 80 ms, 98.8° at 240 ms and settles at 90° at 420 ms.
- **Exits**: `--ease-in` for the menu's close fade (until Phone layout: `--ease-drawer` now, 4.1), the overlay's close (until Smooth entrances: `--ease-lift` now, 8.21), the tech pill and the copy hint hiding, and cards leaving the grid (`tech-order.ts` sink,
  `easeIn` in `readTiming`).
- **Reversals**: the nav wave's in-passing letters come back on `--ease-in-out` (they went back on
  ease-out), and the metric flicker's dips run on `--ease-in-out` per keyframe (they were linear).
- **Left linear on purpose**: the progress bar (removed in Wide layout) and the featured parallax (their time is the scroll), the
  users dot's fade (8.23), the discrete `visibility`/`display`/`overlay` steps, and the constant hold
  segments in Web Animations. Pointer-follow effects keep their lerp. No `transition: all` anywhere.
- **QA** (`qa/polish-2h/`): `frames.mjs` (LABEL=before|after) pauses and seeks every transition on the
  hero Resume, GitHub, email and View all projects buttons through hover-in, hover-out, press and release,
  and logs the values. `sheet.mjs` makes one sheet per button. Measured: the Resume strip is 4% across at
  80 ms (73% before); a press reaches .9747 at 40 ms and settles at .97 by 160 ms; a release overshoots
  to 1.0029 at 80 ms and is at rest by 150 ms; the copy icon pops to 1.095 at 80 ms.


### 8.39 First-scroll entrances (feat/smooth-entrances)
The first scroll through the page is animated: every piece fades in and rises as the reader gets to it, then stays put
until the next page load. One script and one set of rules, `ui/ScrollReveal.astro`, home page only. Rewritten in the
Smooth entrances milestone (Aarush's design and code): made to be seen, and nothing jumps, wobbles or snaps. It
replaces polish 2i's entrances (masked heading lines, settling letter-spacing, tiles and circles popping, the timeline
rule drawing down) and polish/motion-skim's rules (pieces starting below the screen, a skim just showing them). Both are in
git history (PRs #38 and #55).

**The move.** The same for every piece marked `data-reveal`:
- It fades in and rises `--reveal-rise` (16 px; 28 until Fuller page) over `--reveal-fade` = `--dur-slow` × `--reveal-pace` (0.5 s; 0.84), both on
  `--ease-entrance`.
- `fade` and `fade-slow` only fade. `calendar` fades its weeks column by column, left to right: a column starts at its
  place in the view (`--p`) of `--stagger-cap`.
- `card`: the card rises, and its glass and its content fade. Opacity on the card itself would switch the glass's blur
  off until the end, then on with a pop.
- The timeline's logos, dots and rule belong to their role and fade with it.
- Only `opacity` and `translate`: scale, letter-spacing and masks redraw the text on every frame, and it shimmers.
  Waiting pieces already have their own layer (`will-change`).

**When a piece starts.**

| The reader | What starts |
|---|---|
| Scrolls | A piece whose top is 3% of the screen up from the bottom edge (`LINE`; 8% until Fuller page) |
| Stops for 80 ms (`REST_MS`; 150 until then) | Everything whose top is above the bottom 1% (`EDGE`; 4% until then) |
| Moves fast (over 2 screens a second for the last 100 ms, `FAST`; 3 until Fuller page), or jumps (an in-page link, a hash change, Back or Forward in the page; for 1 s) | Everything down to where they are, at once, in half the time; what was already coming in speeds up to twice its pace. So nothing in the middle of the screen is still faint |
| Reaches the page's end | Everything left |

- Nothing is skipped or cut short, and an entrance that has started always finishes.
- The pieces of one section (`closest('section, footer')`) that start together go in order: each one its `--reveal-at`
  after the first (`src/lib/reveal.ts`: the eyebrow, the heading, then the rest), each step at most `--stagger-cap` / the
  group's size, so a group spreads over 140 ms at most (320 until Fuller page). Sections don't wait for each other.
- After its entrance (by time, not `transitionend`) a piece's state and delay are removed, so its own transitions are
  untouched.
- A featured card's pose (4.4) can change during its entrance. That turns the entrance's own fade toward the new opacity, in the time it
  had left (at least `--dur-slow`), and the state stays until it's there.

**With the pinned sections (8.52).** What leaves the screen fades on the same `opacity`, with scroll-driven animations.
Chrome starts no transition on a property an animation holds, and `stage-end` always holds it, so from the Pinned
sections milestone until this one the roles, the education tile, the cards and the projects' buttons popped in at once in Chrome. So:
- A piece with an entrance state has no leaving fade (`animation-name: none`).
- One that has played while it's already on its way out (its bottom edge within `--stage-top` + `--stage-fade`) keeps its
  state, at full opacity, until it's off the screen or back below that. Handing over in between would jump. It costs one fade
  on the way out, the first time, for a piece passed within about a second of its entrance.

**Never hidden.**
- Hidden only by the script, under `html.js` and `prefers-reduced-motion: no-preference`. Not what's on screen as the page
  opens; with a fresh `/#link`, not the target, anything before it, or a screen after it; nothing on Back or Forward from
  another page (the scroll is restored after the script runs). A reload opens at the top (8.27) and plays like a fresh visit.
- Keyboard focus inside a waiting piece shows it at once. A tap only starts it: showing it at once would move it from under
  the finger, and the click would be lost.
- Printing shows everything, by CSS alone and by the script on `beforeprint`. Switching to reduced motion too.

**To change it:** `LINE` in ScrollReveal for how late a piece starts, `--reveal-pace` for how long it takes, `--reveal-rise` for how
far it moves.

**Measured** (`qa/smooth-entrances/`, local production build; Chrome, WebKit 26.6 and Firefox 155 at 1440 and 390, a fresh
load each time). `qa/motion-skim/` is retired: its skim test asks for the opposite.
- `trace.mjs`, every piece's opacity on every frame, scrolled at 0.45, 0.75 and 1.1 screens a second and in hard flicks: the
  largest change in a 60 fps frame is 0.057 in Chrome and Firefox and 0.08 in WebKit (which draws at 30 fps here; two readings
  of 0.10 with other tests running beside it). Main: 1.00 in Chrome (the pop above). No scale, no letter-spacing, no layout shift, nothing left.
- (Since Tilting project cards pieces start 8% up, and 150 ms after a stop: Aarush, they came slightly too late. The fade is the same. At 1.1
  screens a second at least 90% of each fade is on screen at 1440 in Chrome, 77% before. The numbers below are from before.)
- Scrolling, pieces start 20% up. At 0.45 and 0.75 screens a second the whole fade is on screen (99-100%). At a steady 1.1 the last
  few tiles finish past the top edge (67-92% on screen).
- `behave.mjs`: to the bottom in one frame and by flinging, every piece gets its full entrance; `/#stack`, nav links, Back,
  Tab, reduced motion, no JavaScript and print; 20 taps on a technology during its entrance open the menu, 20 of 20.
- `stop.mjs`: after a stop, what's on screen starts after 212-251 ms (up to 337 in headless Firefox while it drops frames).
- `glass.mjs`, video frames of hard stripes behind a card: the blur comes in evenly over the fade (sharpness 137 → 7).
  On main it switched on in one frame.
- `perf.mjs`, a full scroll at 4x CPU, headed Chrome at 120 Hz, share of frames over 12.5 ms (four runs each): at 1,000 px a
  second 45.8% (main 46.7%) at 1440 and 50.6% (51.5%) at 390. At 2,500 px a second, where main skipped every entrance,
  55.3% (38.3%) at 1440: the price of skipping nothing. Half of the difference is the calendar's 53 columns.

### 8.40 Subtle interactions on the other elements (polish 2j)
Small hover and keyboard-focus effects on the controls that had none of their own, in the spirit of site 3's
(recolor, a few px of movement), on 8.5's tokens and 2h's curves. The project cards, the Resume, email,
GitHub and LinkedIn buttons, the nav wave and the overlay X are unchanged.

**Scope (Aarush):** only things that can be clicked or focused get an effect. The plan also had the hero
photo, the location pin, the experience entries and their tags, and the education tile's gradient turning
180°; none of them is a control, and a hover would say they were (4.5's rule for the static tech chips), so
they were dropped. Two items on the request already existed: the menu's items rising in one after another
(M9, 3.1 #17) and the "View profile" arrow's bounce (8.10).

| Element | Hover (fine pointer) or keyboard focus | In | Out |
|---|---|---|---|
| Header name | the color fades to `accent` (it was `link-hover`) as the text shrinks to .96 from its left edge (it stays on the column). A click (or tap, or Enter) bounces the text's size: a damped spring, independent of the scroll to the top | color `--dur-fast`, shrink `--dur-base`, `--ease-out`; bounce 630 ms (below) | `--dur-fast-out` / `--dur-base-out`, `--ease-in-out` |
| Menu numbers | "01/02/03" slide 4 px right, toward the label, as the label turns accent-2 | `--dur-fast`, `--ease-out` | `--dur-fast-out`, `--ease-in-out` |
| Project tags (grid and overlay) | the chip lifts 1 px (`transform`) on top of the card's own 2 px tag lift (`translate`, 8.15); border to 70% of the card's accent (the tiles' mix); text to `text-muted` (as before, now eased) | `--dur-fast`, `--ease-out` | `--dur-fast-out`, `--ease-in-out` |
| Tech tiles (linked only) | lift 2 px; the logo tilts 4° back on `--io-bounce` (out to ~9°, settling at 4°) and stays tilted while hovered | lift `--dur-fast`, `--ease-out`; tilt `--dur-slow`, `--ease-bounce` | `--dur-fast-out` / `--dur-slow-out`, `--ease-in-out` |
| Contribution days | the day grows to 1.2 (12 px, still 1 px clear of its neighbors) whenever its tooltip shows: hover, keyboard focus, a tap; the tooltip fades in and settles 2 px down | `--dur-fast`, `--ease-out` | day `--dur-fast-out`, `--ease-in-out`; tooltip at once |
| Let's talk | a 2 px line in the text color draws under the heading, left to right, while any of the section's links or buttons is hovered or focused | `--dur-slow`, `--ease-in-out` (a fill) | `--dur-slow-out`, `--ease-in-out` |
| Footer links | an accent-2 underline grows from the left over the grey one (which stays: it tells the links from the text, WCAG 1.4.1); the text turns accent-2 as before | `--dur-base`, `--ease-out` | `--dur-base-out`, `--ease-in-out` |

**How:**
- **Header name:** the text is one plain text node, as before polish 2j; the shrink is `scale` on its span
  (the focus ring is the link's, so it keeps its size). The click's bounce (Header's script, Web Animations,
  linear between samples every 15 ms) is the impulse response of a damped spring,
  s(t) = 1 − 0.1·e^(−t/125 ms)·sin(2π·4 Hz·t): it dips to .94 at ~60 ms, springs past full size to 1.023 at
  ~190 ms, dips to .992 at ~310 ms and settles by 1.5 × `--dur-slow` (630 ms; the script reads the token,
  which the build serves as `.42s`). It's on `transform`, so it multiplies the hover's `scale` and ends on
  it; the page's smooth scroll to the top runs at its own pace (measured: the scroll takes ~650 ms at 1440
  from 1500 px). Under reduced motion: the color only, no shrink or bounce. Tried and dropped on the way
  (Aarush): the letters easing apart (inline-blocks with their kerning put back by a script: "too cramped"),
  then a purple fill wiping through the name from the left (a clipped copy over the text).
- **Contribution days:** the tooltip is the day's own `::after`, so scaling the day would scale its text.
  The day's `scale` is `--day-scale` (registered with `@property`, so it animates) and the tooltip's is
  `1 / --day-scale` around its anchor: its text is at exactly 1x on every frame. The active day is raised
  (`z-index: 1`) so later days don't paint over its tooltip. The tooltip's entrance is a keyframe:
  WebKit ignores `@starting-style` on a pseudo-element and transitioned it in from `translate: 0`, sideways.
  This reverses M7's "tooltips appear instantly" (3.3), Aarush's pick.
- **Footer links:** the growing underline is a `::before` holding a transparent copy of the link's text
  (`data-text`) with an accent-2 underline, so it lands exactly on the font's underline. `::before`, not
  `::after`: an absolutely positioned pseudo-element in the text breaks the font's kerning where it sits,
  and after "prasoon-mahawar.dev" that moved the comma and the rest of the line by a fraction of a pixel.
  A link starts after a space.
- **Let's talk:** the underline belongs to an inline-block around the heading's words, so it's as wide as
  the text. The trigger is `#contact:has(a:hover, button:hover)` (and `:focus-visible`): WebKit doesn't
  update `:has(:is(a, button):hover)` on hover.
- **Project tags:** the card already transitions each tag's `translate` with its staggered delays; the tag's
  own `transform`, border and color join that transition list (ProjectCard) at the timing the tag's state
  sets (`--tag-time`, `--tag-ease`, Projects.astro).

**Rules:** hover needs `(hover: hover) and (pointer: fine)`; keyboard focus (`:focus-visible`) plays the same
effect, plus the ring. Touch gets the existing presses and, on a day, the tap's tooltip and growth; no hover
look stays after a tap (a tap on the name bounces it and leaves it full size). Reduced motion: no movement
(no shrink, bounce, slide, lift, tilt or growth); colors and the two underlines change at once. Nothing loops.
Transform and opacity plus colors, and `--day-scale`. No layout
change: every group's resting screenshot matches main's at 1440, 390 and 340 (reduced motion, `rest.mjs` +
`diff.mjs`), and no footer link breaks across lines from 320 to 1440.

**Measured** (`qa/polish-2j/`):
- `check.mjs` (Chrome and WebKit, 1440 and 390): each of the seven plays on hover and keyboard focus and goes
  back to rest exactly; under reduced motion nothing moves (the name only changes color) and the underlines
  show at once; on touch a tap
  leaves no lift and a day keeps its tooltip and growth. 99 checks, all pass in both engines.
- `top-click.mjs` (the scroll fix): ten clicks on the name from different depths end at the top in Chrome
  and WebKit, mouse at 1440 and tap at 390 (WebKit was 1/10); `same-hash.mjs`: a nav link clicked twice lands
  on its section both times. Polish 2b2's `reload-test.mjs` (reloads, shared links, Back/Forward) passes in
  both engines.
- `day-timing.mjs`: the day reaches 1.158 at ~30 ms and 1.2 by ~130 ms while the tooltip's scale is
  1/scale on every frame (0.8333 at rest); the tooltip is at 79% opacity and 0.42 px from its place after
  ~30 ms (Chrome and WebKit alike).
- Polish 2i's entrance rules (`qa/polish-2i/rules.mjs`, Chrome and WebKit) pass.
- **Stress** (`stress.mjs`: headed Chrome @2x, CDP CPU throttle, after a first scroll so the entrances are
  done; the mouse sweeps every new interaction at ~60 moves a second, then 70 Tabs and 46 arrow keys across
  the calendar, plus 2i's fast wheel scroll at 390): p95 9.2 ms (1440 hover, 5.8x), 10.1 (1440 keys, 5.1x),
  10.0 (390 hover, 4.0x), 10.1 (390 keys, 3.6x), 15.6-15.8 (390 fast scroll, 4.1-4.6x); at most 1 frame
  over 20 ms per run, no long tasks. Runs under 3.4x were discarded. With the name's fill (four extra passes
  over the name; since replaced by the shrink): 1440 hover p95 10.1 and 10.2 ms (4.7x, 5.0x), 3-4 frames over
  20 ms of ~1960, no long tasks.
- `name-bounce.mjs`, `name-tap.mjs`: the bounce's per-frame size (Chrome and WebKit, click, tap and Enter):
  .937 to 1.023 and back to 1, the page reaching the top on its own; after a tap the name is full size.
- **Lighthouse mobile** (local production build): 99-100 / 100 / 100 / 100, CLS 0, LCP 1877-1953 ms in six
  runs; main measured 99-100 with LCP 1803-1956 ms in six runs interleaved with them.
- Screenshots: `shots/<element>-<width>-rest|hover|focus.png` at 1440 and 390 (the menu at 390, the initials
  at 340).

### 8.41 Uniform project card outline (polish 2k)
The featured cards and the All projects cards had a partly lit outline: polish 2a's glass edge was white
12% under a top-left glint, and see-through, so the sheen under it (7% at the top-left, 2% at the
bottom-right) made the top and left edges brighter than the right and bottom. The resting outline is now
one 1 px line in a new token, `--color-border-card` (`#2e2e2e`, 8.3), opaque, on all four sides and
corners. It's the same masked ring on the glass's `::before` (8.8), so the card's size, the glass, its
sheen, blur, grain and shadow, the accent ring and glare on hover, the 9d highlight and every animation
are unchanged. The education tile's `::before` sets its own background, so its UVA ring and glint are
untouched (checked: its computed ring is still the glint over the UVA gradient).

**Measured** (`qa/polish-2k/`, Chrome at 2x, the first visible card of each kind, the pointer away):
- `edges.mjs`, the ring's rendered level (max channel) along each side, corners left out:

  | Card | Before: top | left | right | bottom | After: every side |
  |---|---|---|---|---|---|
  | Featured, 1440 | 68.5 (46-106) | 68.6 (46-106) | 42.1 (39-48) | 43.8 (41-47) | 46 |
  | All projects, 1440 | 73.4 (57-105) | 68.6 (46-106) | 47.6 (40-58) | 49.7 (44-59) | 46 |
  | Featured, 390 | 68.5 (47-106) | 68.6 (46-106) | 43.7 (41-50) | 43.5 (41-47) | 46 |
  | All projects, 390 | 74.4 (52-111) | 73.4 (49-112) | 46.2 (41-52) | 45.6 (41-54) | 46 |

  One exception, not the outline's: from 768 up, the right edge of a card in the left column reads 44,
  because the card beside it paints its drop shadow (`--shadow-glass-card`, about 24 px sideways) over
  that edge. With the shadows off (`ab-border.mjs`, `NOSHADOW=1`) it reads 46; a plain `border` instead of
  the masked ring reads the same 44, so the ring was kept. The old outline had the same dip.
- Screenshots: `<before|after>-<featured|overlay>-<rest|hover>-<1440|390>.png` (the card) and `…-edges.png`
  (its four corners and four edge midpoints at 8x). On hover the accent ring covers the outline as before.


### 8.42 QA and launch (M11)
Visual QA in WebKit (Playwright 26.6, the Safari check deferred since M1) and Chromium at 1440/768/390,
against the three references, this file and the hireability checklist. Captures: `qa/round-<n>/`.

Fixes:
- **Menu focus rings after a tap.** WebKit rings every script `focus()`, so opening the mobile menu with a
  tap or click left a ring (and the accent border) on its X, and closing it left one on the Menu button:
  polish 2d's and 2f's overlay bug, in the menu. polish 2f's helpers moved from `all-projects.ts` into
  Base.astro's head script (`window.lastInput()`, `window.focusWith(el, ring)`, typed in
  `src/scripts/window.d.ts`), shared by the overlay and the menu without an import (8.12). The ring now
  shows only after a keyboard open or close (Enter, Space, Esc), in WebKit and Chrome
  (`qa/m11/menu-focus.mjs`); the overlay's close tests still pass 27/27 in both engines and with the
  fallback (`qa/polish-2d/close-focus.mjs`), and polish 2f's X probe passes.
- **Tap targets** (`qa/m11/audit.mjs` probes each control's effective hit area with `elementFromPoint`,
  1 px steps). Project-card tags (polish 2b's buttons, the grid's and the overlay's) were 22 px tall,
  under WCAG 2.5.8's 24, and the tech tiles 42, not the 44 their comment promised: an absolute box's
  insets count from inside the parent's 1 px border. Tags now reach 4 px past the chip all round (30 ×
  chip + 8; neighbors' areas meet, never overlap) and on touch (`pointer: coarse`) 11 px above and below,
  44 px, into the row's free 16 px; a chip's own box (`::before`, `z-index: 2`) sits above every extended
  area (`::after`, 1), so wrapped rows hand the gap between them to the lower row and no tap on a chip
  ever lands on its neighbor (`qa/m11/tag-hit.mjs`, also with the tags forced onto two rows). Tiles
  reach 44 (`inset: -6px -1px`; an upper tile cedes 2 px to the row below, as designed). Left as they
  are: the calendar's 10 px days (M7, 2.5.8's essential exception) and the footer's inline text links
  (2.5.8's inline exception).
- **Glow lit lines "strong"** (decided after 9c, built here): 8.6 and 8.7.
- **"All repos on GitHub"** (fresh-eyes review: "I can't tell 'View all projects' from 'View all repos'
  without clicking both"): the GitHub button names where it goes, M4's wording. Its accessible name is the
  label plus "(opens in a new tab)". Fits beside "View all projects" from 640 and full width below.
- **Card links line up** (fresh-eyes review: "the GitHub/Live demo row on Project Four sits about 40px
  lower than on Project Three"): a missing link's note moved above the links, so every card's links stay
  pinned to the bottom (GitHub at the same y in both cards of a row, `qa/m11/fresh-check.mjs`).
- **Phone calendar caption** (fresh-eyes review: "On phone it shows only Apr–Sep, yet the caption says
  'in the last year'"): the total is the year's and stays; the Updated line says how much is drawn ("· last
  26 weeks shown", 22 below 368 px, from `NARROW_WEEKS`/`TINY_WEEKS` in src/lib/github.ts). One line at 320-767
  (two with "September" below 368, breaking after the dot); nothing from 768.
- **Menu dialog out of the Tab order.** WebKit made the menu's `<dialog>` (a scroll container) a Tab stop of
  its own: Shift+Tab from the X put a 2 px ring around the whole screen. `tabindex="-1"` takes it out of
  the sequence (script focus still works; the X is focused on open). Both engines now walk the same seven
  stops (`qa/m11/tab-walk.mjs`).
- **Launch prep.** /styleguide deleted (src/pages/styleguide.astro and the `tokens.ts` lists only it read:
  type styles, radii, shadows, easings, durations, breakpoints, containers); `site` was already the
  production URL; sitemap, canonicals and tags checked on a production build (section 4.9); internal links to
  /projects end in a slash like its canonical (both serve 200 on Vercel).
- **The menu fades out in Safari too.** WebKit 26.6 can't animate `overlay`, so `close()` dropped the dialog
  from the top layer at once and the CSS fade-out (M9's "re-check in M11") never showed: the menu vanished,
  where Chromium fades it over `--dur-base-out`. Where `CSS.supports('overlay', 'auto')` is false, the X and
  Esc (`cancel`, prevented) set `data-closing`, which fades the open panel on the same timing, and close it
  after `--dur-base-out` (read with its unit: the minifier writes `.312s`). Measured per frame: WebKit
  1.00 → 0.36 at 292 ms, closed by ~320 ms; Chromium 1.00 → 0.42 at 309 ms, gone at ~330. Menu links still
  close at once (the page scrolls to the section). Reduced motion: instant. polish 2b3's lock probe passes in
  both engines; focus returns to the Menu button (ring after Esc).

Measured (final build):
- **Against the spec** (`qa/m11/audit.mjs`, WebKit): every type style at 390/768/1440 matches 2.3; header 64; gutters
  16/24; section gaps 40/64; title block → content 16 (Contact's line 8, part of its title block); card padding 16/20;
  chips 34; no horizontal scroll on any page at 320/360/390/640/768/1024/1440; the one-liner ends at 260 of 844 px at
  390 and 292 of 900 at 1440. Tap targets 44 px and up except the documented exemptions above.
- **Against the references** (side-by-side sheets in `qa/round-1/sheets/`): site 1's type scale, heading rhythm
  (eyebrow tight to the h2, 16 px to content), order and density hold; what differs is on record (gutters 2.5,
  pill buttons 3.3, no banner/socials/carousel section 1, 10 px calendar cells 4.6, a 180 px wordmark 2.3). Site 2's
  chip material and site 3's palette and interactions match 4.5 and 8.3-8.13.
- **WebKit vs Chromium**: page heights equal and every box within 1 px on all three pages at all three widths
  (`qa/m11/boxes.mjs`; the experience dates sit 1.1 px apart, inline baseline rounding); pixel differences are text
  rasterization. WebKit's video frames show the header and menu glass blurred (its screenshots never do).
- **Console**: no errors, warnings or page errors in either engine, on every page and through the menu, overlay,
  tiles, tags, the pill, copy email and the calendar's keys (`qa/m11/console.mjs`).
- **Keyboard** (`qa/m11/tab-walk.mjs`, Tab in Chromium, Alt+Tab in WebKit): skip link first; a ring on every stop;
  none under the sticky header; no hidden or inert stop; the calendar one stop; menu (7 stops) and overlay (23)
  keep focus inside (native modals hand it to the browser's own UI between last and first) and Esc returns it
  to the opener with its ring.
- **Reduced motion** (`qa/m11/reduced.mjs`): nothing hidden at load or after a scroll, no running animation (the
  tech highlight's 900 ms hold is a constant), no cursor glow or progress bar, `scroll-behavior: auto`, no hero
  intro, hovering a card moves nothing, the overlay and a tile filter are instant.
- **axe-core 4.13** (`qa/m11/axe.mjs`, WCAG 2.0/2.1/2.2 A+AA, both engines, every page at 390/1440 plus the menu and
  the overlay open): 0 violations, 0 best-practice findings. To review, as expected: `aria-controls` on the
  `aria-haspopup` openers (the dialogs exist), contrast over pseudo-element backgrounds (measured in 8.7, 8.25), the
  calendar's days (M7's exception).
- **Lighthouse 13.5 mobile** (local production build, `qa/m11/lighthouse-final/`):

  | Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
  |---|---|---|---|---|---|---|---|---|
  | / (3 runs) | 100, 100, 100 | 100 | 100 | 100 | 0.9-1.0 s | 1.8-1.9 s | 0 ms | 0 |
  | /projects/ | 100 | 100 | 100 | 100 | 0.8 s | 1.7 s | 0 ms | 0 |
  | /404.html | 100 | 100 | 100 | 63 (noindex, intended) | 0.8 s | 1.5 s | 0 ms | 0 |

  Home page 69.7 KB gzipped (59.3 in M10b, before polish 2a-2k).
- **CMS round trip** (scratch branch, deleted): one save per Pages CMS section, written with its serialization;
  `cms:check` passed, the local build and the Vercel preview showed all six edits, and /resume.pdf served the newly
  chosen, differently named PDF byte for byte (sha256) as `application/pdf`.
- **Hireability checklist**: 1 (above the fold at 390 and 1440), 2, 3 (header and hero; /resume.pdf 200), 7, 9
  (Lighthouse, CLS 0, tap targets, no horizontal scroll) and 10 pass. 4, 5, 6 and 8 wait on content: placeholder
  projects with example.com demos and profile-only GitHub links, Git listed without a project, 0 pinned repos
  (PROGRESS, Still placeholder).

### 8.43 Centered footer (polish 2l)
The footer's © line ("© 2026 Aarush Penmetsa · Built with Astro") and the design-credits line sat left of the
page's center. **Cause:** not padding, a grid or the scrollbar. The footer is a `page-column` (`margin-inline:
auto`, 24/24 px or 16/16 px padding) and both paragraphs' boxes were exactly centered (0 px off), and
`scrollbar-gutter` applies only under the scroll lock (8.31). The lines just kept the default `text-align:
start` inside the 720 px box, so the © line's middle sat 217 px left of the page center at 1440 and 768 and
36 px left at 390, the credits' 116 px and 58 px. **Fix:** `text-center text-balance` on the block holding
the two lines (Footer.astro). The credits paragraph drops its `text-pretty` (it would override the inherited
balance). The text, the links, their underline growth (8.40), focus rings, colors and every box stay as
they were.

**Round 2 (Aarush: "I want the big grey text of my name to be laterally centered at the bottom"):** the
wordmark sat outside that block, on the column's left edge: its letters' middle was 42.75 px left of the page
center at 1440 and 768 and 55.75 px left at 390. `text-center` on the wordmark's box centers its text box
(the word's advance width) exactly. The word always fits the column (630 of 720 px from 768 up, 245 of 288
at 320 and wider), so it is never clipped and never falls back to start alignment. The box, its height,
the crop at 0.66em, the clip wrapper (8.31) and the fade-in entrance are unchanged.

What remains is in the letters, not the layout: the drawn letters sit 2.5 px right of center from 768 up
(2.75 in Chrome) and 0.75 px (1.25) at 390. The crop cuts the "A" where its legs are still narrow, so its
visible left edge sits 16 px inside the text box at 180 px, while the "h" stem ends 11 px inside the right
edge. Kept as is, with no optical nudge: the word comes from Settings (the name's first word), so a
correction fitted to "A…h" would be wrong for another name or font.

**Measured** (`qa/polish-2l/`, WebKit and Chrome, reduced motion):
- `measure.mjs`: each line's ink edges (Range client rects, grouped by line) against half of
  `documentElement.clientWidth`. Before: 0 px box offset; line offsets -216.99 / -116.21 (1440, 768),
  -35.99 / -57.73 and -58.08 (390). After: 0.00 in WebKit, 0.01 at most in Chrome, every line.
- `sweep.mjs`, every width from 320 to 760 and every 10 px to 1440 (509 widths): the worst line offset is
  0.00 px (WebKit) and 0.01 (Chrome, also with classic scrollbars, `SCROLLBARS=1`); no link breaks across
  lines (2j's rule, 8.40); the © line is one line everywhere; the credits wrap at 320-519 px into two lines of
  243 and 242 px ("Design inspired by prasoon-mahawar.dev," / "andrijaweb.vercel.app and thegr8binil.me."),
  the same break and line count as before, so the footer's height doesn't change. Right after a window is
  resized down from 1440, Chrome lays the column out 16 px narrower for a moment (a 272 px box at 320, so the
  286 px © line wraps whatever its alignment); it settles within 400 ms (`WAIT=400`, `resize-probe.mjs`).
- `underline.mjs`: each link hovered at 2x; the accent-2 underline's ends and pixel count match main's within
  half a CSS pixel (sub-pixel position, now that the lines start at fractional x) in both engines.
- `wordmark.mjs` (round 2): the wordmark's text box (its alignment and the canvas advance width) and its
  visible ink (two 2x screenshots, letters on and transparent, so the background grid cancels out) against
  the page center. `SWEEP=1 STEP=10`, 115 widths from 320 to 1440 in WebKit and Chrome: text box 0.00 px off
  at every width; visible ink at most 2.50 px (WebKit) and 2.75 px (Chrome) right; never clipped.
- Screenshots with a temporary center guide (red, the page center), cyan ticks at each line's ends, yellow
  at the wordmark's text box and orange at its visible ink, with every offset in the label:
  `qa/polish-2l/<1440|768|390>.png` (WebKit) and `qa/polish-2l/chrome/` (not committed).

**Round 3 (Aarush: remove the "Design inspired by…" line; the name slightly bigger on mobile):**
- The credits line is gone: Settings' footer credits is empty (`footerCredits: ''`, what the CMS writes when
  the field is cleared), and the footer already drops the line when it's empty. The field, its CMS form and
  the component's support stay, so filling it brings the line back. The wordmark's entrance now follows the
  © line by one `--stagger-intro` (it waited two, leaving an empty beat where the credits were).
- The wordmark is 80 px below 768 (`--type-display-size` and its leading, 70 → 80; 180 from 768 up as before).
  80 is the largest round size whose word still fits the 288 px column at 320 (280 px; 84 would need 294),
  so it stays centered and is never clipped. Its box grows with it (0.66em: 46 → 53 px), so phone pages
  are 7 px taller there and lose the credits' two lines above.
- Measured: `wordmark.mjs` sweep (115 widths, both engines): text box 0.00 px off everywhere, never clipped;
  the letters as drawn 1.25 px right at 320-767 (1.5 near 767) and 2.5 / 2.75 from 768, as in round 2.
  `hscroll.mjs`: no horizontal scroll on /, /projects/ or the 404 at 14 widths from 320 to 1440 in either
  engine. No "Design inspired" text on any built page.

### 8.44 Mobile spacing (polish 2m)
Superseded in part by polish rhythm (8.46): the section gap is 72 px below 768 (the 640-767 dip to 40 is gone)
and 96 from 768, the hero has no bottom padding, section headers share one spacing (4 px eyebrow → h2, 16 / 20
px h2 → content, so the phones' 4 / 24 px in the dense sections became 4 / 16), Tech stack's 24 / 12 px apply at
every width, and the button rows space every two controls 24 px apart edge to edge. The rest of this section
(the footer's inner spacing, Activity's text lines, the landing rule) still holds. Below is as measured then.

Phones (<640) read the lower sections as crowded: Experience and Projects space big padded cards 16-24 px
apart, while Tech stack, GitHub activity, Let's talk and the footer packed small items 8 px (or 0) apart under
40 px section gaps. The new values are in 2.5 (one section-gap token, `--space-section` 56 px on phones; page
edges on `--space-edge`; the landing rule; the per-section table), and section 4 notes them. Spacing only: no
text, color, component or motion change.

**Measured** (`qa/polish-2m/`, local production build, WebKit unless noted, reduced motion for layout):
- `audit.mjs` (360, 390, 430): every gap in 2.5's table as listed, at all three widths; section gaps 56 (88
  above Experience), footer 56 above. Chip rows per group unchanged (360: 2/2/2/1, 390: 1/2/2/1, 430: 1/1/2/1);
  contact links 44 px tall (Resume 216 / 246 / 286 px wide). The calendar keeps its size (283 px at 360, 335 at
  390 and 430), cropped as before, with no horizontal scroll. Phone pages grow about 235 px (390: 4717 → 4951).
- `shots.mjs` + `same.mjs`: full-page captures before (main) and after, `qa/polish-2m/{before,after}/<width>.png`.
  640, 700, 767, 768 and 1440 are pixel-identical in WebKit, 768 and 1440 in Chrome; /projects/ and the 404 too
  at 768 and 1440. At 390 /projects/ is 32 px taller (the footer's spacing) and the 404's centered block sits
  16 px higher (its footer is 32 px taller in the same 100svh page).
- `jump.mjs` (360, 390, 430 WebKit; 390 Chrome): nav-menu jumps to Experience, Projects and Stack and fresh
  `/#activity`, `/#stack` visits land with the eyebrow 40.0 px under the header (main: 40.0), the section top
  exactly at its 48 px scroll margin; 768 and 1440: 64, as on main. `/#contact` stops at the page's end, as on
  main. The nav's `aria-current` follows each jump.
- `qa/polish-2b3/fling-test.mjs`: all pass in WebKit, Chrome and `FALLBACK=1` (document height constant at 4951
  through every fling and toolbar move; no script scroll, focus or history write; exact scrollY after the menu
  and the overlay close).
- `reveals.mjs`: after a full scroll at 360, 390 and 430, no entrance is left hidden; no horizontal scroll.

### 8.45 Editable tech groups (polish 2n)
The Tech stack's four fixed categories (a select on each technology, their order a Sections setting) are now
groups Aarush manages in Pages CMS. A data change only: the tile, its hover, the wrap, 2i's entrance wave and
2m's phone spacing are the same code, and section 4.5 has the rules.

**Model.**
- `src/content/tech-groups/<name>.yml` (collection `techGroups`; "Tech groups" in Pages CMS, right after
  Technologies, listed by order): `name` (the `h3`), `description` (CMS only), `order` (lower first, steps
  of 10; new ones 999), `visible` (default on). The id is the file name, as for technologies; the CMS can't
  rename files, so a group's Name can change freely.
- A technology's `group` is `reference('techGroups')`, stored as the file name (`frameworks.yml`), like the
  projects' technology references. Required: empty or missing reads "Required".
- `src/lib/tech.ts`: visible groups by order, then name; each with its visible technologies by order, then
  name; a group with none is left out. Technologies in a hidden group skip the logo work. A technology whose
  group doesn't exist throws with its name (cms:check stops a build first; this covers `npm run dev`).
- Heading ids are `stack-` plus the group's file name (`stack-developer-tools`): unique even when two groups
  share a name, and never a space inside `aria-labelledby`.
- cms:check (prebuild): a technology in a missing group fails the build, one line per technology, naming it
  and saying to pick another group; a hidden group prints a note listing the technologies it leaves out; two
  groups with the same name (case and spaces ignored) print a warning.

**Starting groups** (Aarush's mapping): Languages 10 (Python, TypeScript, Java); Frameworks 20 (React 10,
Astro 20, Tailwind CSS 30, FastAPI 40, Spring Boot 50, PyTorch 60); Developer Tools 30 (Git 20, Docker 30,
PostgreSQL 40). Merging made the old numbers tie, so four changed (FastAPI, Spring Boot, PyTorch,
PostgreSQL) to keep frontend, then backend, then ML; the others kept theirs.

**Measured** (`qa/polish-2n/measure.mjs`, local production build, WebKit with reduced motion; Chrome reads
the same at every width). Before: main, four categories.

| Width | Section height (px) | Rows per group |
|---|---|---|
| 1440, 768 | 428 → 350 | 1/1/1 |
| 640 | 400 → 364 | 1/2/1 |
| 390 | 514 → 424 | 1/2/1 |
| 360 | 606 → 516 | 2/3/1 |
| 320 | 606 → 562 | 2/3/2 |

Spacing as before: groups 16 apart, heading to tiles 8, the first group 16 under the `h2` (phones 24 / 12 /
24, rows 12). No horizontal scroll at any width; no entrance left hidden after a full scroll. A tag on a
project whose technology's group is hidden still filters ("Showing 1 PostgreSQL project first", WebKit and
Chrome; `hidden-tag.mjs`). Captures: `qa/polish-2n/<width>.png` (WebKit) and `qa/polish-2n/chrome/`.

### 8.46 Spacing and type rhythm (polish rhythm)
One rhythm for the whole page: every section 96 px from the next (72 below 768; from 1024 the room a title holds in
since Pinned sections, 8.52), every section header the same,
bigger and fluid headings, even button rows and a flush activity graph. Values are in 2.3 and 2.5.

Phone layout changed three things here: below 640 the button rows are 16 px apart, not 24 (neighbors in a row still are);
the roles are 28 px from the line between them, on both sides (4.3); and a project card's text ends as far from its bottom edge
as from its sides (4.4). The section gaps and headers are unchanged. The table is as measured then.

**How a gap is measured** (`qa/rhythm/measure.mjs`, Chrome, reduced motion): from the bottom of the last visible
item in one block to the top of the first in the next. Visible: text (each line's line box: the text's range
grown by half-leading to its line height), images and icons, and anything drawn with a border or background
other than the page's black (pills, glass cards and the education tile, chips, calendar cells, the footer's
rule) as its border box. Items are clipped by overflow-hidden ancestors (the email button's rolled-away label
doesn't count), an SVG that paints nothing is skipped (the email pill's hover outline at rest), and a border on
some sides only counts as those lines. `STRICT=1` counts only edges at 3:1 or more against the page, looking
through faint outlines (`#2e2e2e`, `#323228`) to the text inside: the rule the brief's "measured today" numbers
follow (85 to the education tile's text, 81 past the footer's rule). Aarush chose the default (any drawn edge):
under STRICT the tile's 21 px padding counts as gap, so one gap token can't make every boundary equal.

| Before → after | 1440 / 768 | 390 |
|---|---|---|
| Sections: hero→Exp, Exp→Proj, Proj→Stack, Stack→Act, Act→Contact, Contact→footer | 103.5, 63.5, 63.5, 63.5, 64, 64 → 95.5, 95.5, 95.5, 95.5, 96, 96 | 87.5, 55.5, 55.5, 55.5, 56, 56 → 71.5 ×4, 72, 72 |
| Eyebrow → h2 (every section) | 0 → 4 (3.8 at 768) | 0 / 4 → 3.6 |
| h2 → first content | 16 (Contact 8.5) → 20-20.7 | 16.5 / 24 / 12.5 → 16.4-16.9 |
| Tech stack: label → tiles · group → group | 8.5 · 15.5 → 12.5 · 23.5 | 12.5 · 23.5 (unchanged) |
| Button rows, neighbor to neighbor | hero 24 · 24 · 24; Contact 36 · 24 · 24 → hero 24 ×3; Contact 48 (rest) / 24 (grown) · 24 · 24 | hero 20 · 24, rows 12; Contact 24 · 36, rows 16 → 24 everywhere |
| Activity graph / legend short of the column's right edge | 34 / 34 → 0 / 0 | 23 / 23 → 0 / 0 |
| h1 / role / one-liner / h2 / h3 (px) | 36, 20, 20, 24, 20 → 52 (41.8 at 768), 18, 18, 30 (26.2), 20 | 30, 16, 16, 20, 18 → 36, 18, 18, 24, 18 |

The ±0.5 px are sub-pixel: the gaps' margins are exact (72 / 96, 4, 16 / 20, 12, 24) and the measured text
boxes and chips sit on half pixels; at 768 and 390 the fluid h2's fractional line box (31.4, 28.8 px) moves
its text box by up to 0.4 px.

**Notes**
- Name: Aarush kept the size clamp over "one line from 410 px": "Aarush Penmetsa" is 7.93 em wide at -0.02em,
  so beside the 124 px photo it fits on one line from ~467 px (36.3 px type at 410 would need 288 of 238 px);
  below that it wraps at its space, as at 390 before. Below 368 px the photo is 96 px (`max-[23rem]:size-24`):
  at 320 "Penmetsa" (154 px at 36) didn't fit beside a 124 px photo and the page scrolled sideways by 6 px.
- At 390 x 844 the photo, name, role line, one-liner, Resume and the email pill end at 496 px. The intro (8.11)
  plays unchanged, five groups 60 ms apart (`qa/rhythm/intro.mjs`, sheets `intro-1440.png`, `intro-390.png`).
- Headings' line masks (8.39) at the new sizes (`masks.mjs`, Chrome and WebKit, 1440 / 768 / 390 / 320): no ink
  while hidden; shown, the ink is pixel-identical to the heading with the mask off (nothing clipped).
- The 404 and /projects share `h1`, `lead` and the header spacing (/projects only); the 404's footer is 72 / 96
  px below its content.

**Measured** (local production build): `measure.mjs` before/after above (`before.txt`, `after.txt`, the STRICT
runs `before-strict.txt`, `after-strict.txt`); no horizontal scroll at 32 widths from 320 to 1920 on /, /projects/
and the 404, Chrome and WebKit (`hscroll.mjs`); Lighthouse mobile 100 / 100 / 100 / 100 in three runs (LCP 1.9 s,
TBT 0, CLS 0); no layout shift on a full first scroll at 1440, 768, 390 (`qa/polish-2i/scroll-cls.mjs`); no
entrance left hidden (`qa/polish-2m/reveals.mjs`); the 2b3 fling test passes (WebKit); nav jumps land each
eyebrow 40 px (below 768) or 64 px under the header (`qa/polish-2m/jump.mjs`), fresh `#activity`/`#stack` visits
within 1 px.

### 8.47 Project cards v2 (project-cards-v2)
Image frames, card balance, dates, "View all projects" only when there's more, and the tag targets; the specs
are in 4.4. Not changed: the 2-column grid and every interaction (lift, tilt, glare, magnet, shimmer, the
FLIP reorder, 8.15-8.22, 8.33).

**Measured** (local production build; scripts and captures in `qa/project-cards-v2/`; for the captures Neurotech
was set to `browser` and RoomMate to `phone` in the working tree only, never committed, and Neurotech got
"Dec 2025 – Present"):
- Image box (`check.mjs`, Chrome and WebKit, 320 / 390 / 640 / 768 / 1024 / 1440 / 1920): the frame is 219.75 px
  tall on a 352 px card in every frame, as main's bare image (218.75 + its 1 px line). Smallest gap from a phone
  or the browser window to the box's edge: browser 15.8 px (12.9 at 320 and 640-767), one phone 18.4 (15.0),
  three phones 20.8 (17.0). No horizontal scroll at any width.
- WebKit let a screenshot stretch an `aspect-ratio` phone (84 × 191.5 instead of 182), so the phone's height is
  `calc(var(--w) * 19.5 / 9)`. Both engines: 84 × 182.
- Metrics (`metric-fit.mjs`, `metric-width.mjs`): `small` runs 6.7-7.3 px a character, so 48 characters are
  334-349 px against the 290 px column: they wrap in Chrome and WebKit. 40 fit. The limit is 40.
- Balance (`band.mjs`): the empty band above Neurotech's links at 1440 and 768 is 64 px (on main ~110: the link
  note had its own line); with RoomMate's metrics shortened to one line each it's 24 px (RoomMate's second
  metric). At 390 (one column) there's none.
- Tags (`tag-hit.mjs`): fine pointer 59-99 × 30 px, coarse 59-99 × 44 px, no two areas overlapping, at 1440, 390
  and 320.
- With four throwaway projects added (6 visible; `overlay.mjs`): "View all projects" and the overlay render, and
  the overlay's lite cards show the browser and three-phone frames; with 2 visible, neither is in the HTML.
- Lighthouse mobile, three runs: 100 / 100 / 100 / 100 each (FCP 0.9 s, LCP 1.9 s, TBT 0, CLS 0).
- Screenshots (1440, 768, 390): `frames-<w>` (browser and one phone), `frames-hover-1440/768` (the browser card
  hovered: lift, tilt, ring, glare, zoom), `phone3-<w>` and `phone3-hover-<w>` (RoomMate's image three times, to
  show the layout), `none-<w>` (both bare), `short-<w>` (RoomMate's metrics shortened), `overlay-<w>`.

### 8.48 Project card follow-ups (fix/project-cards-followups)
Aarush's answers to 8.47's open questions.
- "View all projects" and the All projects overlay always render again, whatever the number of projects (as
  before 8.47). A shared `/#all-projects` link opens the overlay as it did before, so no redirect to /projects
  is needed. Measured (`overlay-back.mjs`, Chrome and WebKit, 1440 and 390, 2 projects): the button opens the
  overlay (`#all-projects`, 2 cards), Esc closes it, a fresh `/#all-projects` opens it.
- (The Projects section milestone keeps both rules below. Its landscape cards' text column is about as wide, 318 px at
  1440, so a metric wraps the same way.)
- Metrics: the warning's limit is 60 characters (was 40), about two lines in a 352 px card; 40 or fewer still
  fit on one line. RoomMate's first metric (70) still warns; its second (59) no longer does.
- Tags on coarse pointers: `min-width: 2.25rem` (36 px) and centered text on every tag button's chip, so a
  one- or two-letter name gets a 44 px area too. Measured with a C tag added to Neurotech in the working tree
  only (`tag-hit.mjs`): touch C 44 × 44, mouse C 35 × 30 (unchanged), no overlaps at 390 and 320;
  `tags-c-touch-390.png`, `tags-c-mouse-390.png`.

### 8.49 Wide layout and card frames (feat/wide-layout)
The first step of the scroll redesign: no progress bar (4.0), a 1056 px column (2.6), title and content side by side
from 1024 in four sections (2.6), and an accent frame around every project image (4.4). Content, colors, fonts, the
hero and the cards' interactions are locked (CLAUDE.md).

**Measured** (local production build, `qa/wide-layout/`; browser and phone frames on a throwaway copy whose
projects were set to them, never committed):
- Column (`geom.mjs`, Chrome and WebKit, 13 widths from 320 to 1920): every section on the same edges, no running
  text past 65ch, the graph and its key within 1 px of both edges (WebKit rounds up to 0.7 px, as on main), the
  wordmark at 98.3% of the column. No horizontal scroll at 32 widths from 320 to 1920 on /, /projects/ and the 404.
- Below 1024, moving the sections into `SectionStage` changed nothing (`same.mjs`): 1,074 element boxes identical at
  1023, 900, 768, 767, 640, 390 and 320, both engines.
- Card hover (`hover.mjs`, main on :4324): 1,057 computed values per run (lift, tilt, glare, ring, title, shimmer,
  zoom, tags, metrics, magnet, their timings, and the overlay's cards) equal main's at 1440 (Chrome, WebKit) and
  768 (Chrome).
- Frame under tilt (`tilt.mjs`, `tilt-video.mjs`): at rest and tilted toward each corner, the whole line and its
  four corners are drawn for all three frame types. WebKit is read from video frames: its screenshot API draws a
  3D transform without the perspective.
- Images on /projects and in the overlay at 2x (`sharp.mjs`): every file is at least twice its rendered width at 320,
  390, 768, 1024, 1440 and 1920, in every frame type (at 1440: 482 px bare from 1080, 437 browser from 960, 88 phone
  from 320), so no larger width was added.
- The image box with its frame: 311.75 px tall on a 496 px card, 221.75 on 352 (219.75 before).
- Scroll lock (`lock-probe.mjs`): page and parallax hold still behind the menu and the overlay, exact position back.
  The entrance rules (8.39), the skim test and the nav landings (64 px, 40 on phones) pass.

### 8.50 Projects section (feat/projects-section)
Landscape cards beside the title (4.4), technologies that open the overlay (8.19, 8.21) and a smoother image zoom
(8.15 C8).

**Measured** (local production build, `qa/projects-section/`; Chrome, WebKit and Firefox 155, main on :4324; the
four-featured build was a throwaway worktree, never committed):
- Menu (`menu.mjs`, 57 checks): all pass in the three engines with a mouse and with reduced motion at 1440, and with
  touch at 390. From a tile, from a featured card's tag and with a tile near the bottom of the screen: X, Esc, the
  backdrop and Back each leave the same `scrollY`, no hash and focus on the button; Forward reopens it; "View all
  projects" after a filtered visit shows every project with no pill; a tag inside and its clear button work as before;
  both shared link forms show the right order in every frame and close on the site. `nojs.mjs`: tiles go to
  /projects/, the featured cards show.
- Zoom (`zoom.mjs`, both cards: hover, leave, hover, leave, back in partway): the scale and the tilt start within
  one frame of each other, no 60 fps frame covers more than 11% of the zoom, and it never waits or reverses. The
  first card, with the parallax, is the same. Headless Firefox draws about 16 frames a second here, so its
  figures are scaled to 60 fps. `tilt.mjs` (Chrome and WebKit video): no one-frame brightness jump, nothing clipped
  at the corners.
- Hover (`hover.mjs`): of 1,057 computed values, only the zoom's delay and curve differ from main (Chrome at 1440 and
  768, WebKit and Firefox at 1440). The magnet differs by up to 0.33 px in WebKit and Firefox, which round the
  pointer to whole pixels: the links sit at other fractions of a pixel now.
- Layout (`layout.mjs`, 320 to 1920): no horizontal scroll, every image file at least twice its rendered width, no gap
  between sections, and the other sections, the overlay and /projects laid out as on main.
- Four featured (`four.mjs`: two-line title, six tags, browser and three-phone frames, a fifth featured and one that
  isn't): four cards in `featuredOrder`, nothing overflowing, in the three engines at the same eight widths.
- Skim test (`qa/motion-skim/skim.mjs`): depends on where sections fall in its steps. At its default 300 px WebKit
  misses one or two groups per run here and none on main; at 310 and 320 px main misses too; at 280 and 290 both pass.
  The entrances' code for scrolling didn't change.
- Lighthouse mobile, three runs: 100 in every category (FCP 1.0 s, LCP 1.8-1.9 s, TBT 0, CLS 0). The page is 69.0 KB
  gzipped (72.5 on main).

### 8.51 Technology filter (feat/tech-filter)
The All projects overlay's filter (8.21), replacing the "<Tech> first ×" pill.

**Measured** (local production build, `qa/tech-filter/`; Chrome, WebKit and Firefox 155; eight projects and nine
technologies in a throwaway copy, never committed):
- Behavior (`behave.mjs`): with a mouse at 1440 and 768, touch at 390 and 320, and reduced motion. After every pick the
  DOM, the screen, the grey cards, the chips, the checklist and the URL agree; after the last chip, the first order in
  color. Four, five and six chips: one row width (±0.6 px), the fourth cut at its middle, faded at the right, and at the
  left once scrolled; 16 px to the X throughout. X, Esc, the backdrop and Back from "View all projects", a tile and a
  tag: the same `scrollY`, focus on what was pressed.
- Motion (`frames.mjs`, nine sequences): every chip and card has the same position and color right before and right after
  each input, ticks 45 ms apart and a clear mid-glide included, in the three engines; at 60 fps in Chrome no frame
  moves out of line with the ones around it.
- First paint (`firstpaint.mjs`): with module scripts switched off, as a slow connection first paints it, six shared
  links at four widths match the finished page: chips, row, fade, cards, colors, tags.
- One choice at 4x CPU with eight cards (`perf-ab.mjs`): 33 ms of script (main's pill 22; 71 before `Intl.ListFormat`
  went and the tokens were read once). Ticking and removing for 7 s (`perf.mjs`): p95 frame 16.8 ms at 1440 and 390;
  long tasks of 50-67 ms on some picks at 1440, none at 390.
- Contrast on a grey card (computed): titles 6.0:1, body text 4.4:1, the role line and tags 2.8:1. In color, on hover or
  focus, 17.5, 11.7 and 6.2.
- The dark tint on the menu's cards (`tint.mjs`, Chrome at 1440, 768 and 390, opened from five places on the page, the
  brightest 2% behind the text): with a project image behind a card, body text went from 3.5 to 8.7:1 and the role line
  and tags from 1.9 to 4.6:1. Grey cards there: 3.8 and 2.4:1 (2.1 and 1.4 before).
- Lighthouse mobile, three runs each: 100 in every category here and on main (FCP 1.0 s, LCP 1.9 s, TBT 0, CLS 0). The
  page is 72.6 KB gzipped (69.0 on main).

### 8.52 Pinned sections (feat/pinned-sections)
Each section's title holds still while its content scrolls past, then fades out as the next one takes over. Only
`position: sticky` and CSS scroll-driven animations: no script, package, snapping or inner scroll area. The CSS is in
global.css ("Pinned sections"), the lengths in tokens.css (`--stage-*`).

**Markup** (`ui/SectionStage`): `hold` (default on), `arrive` and `last` become `data-hold`, `data-arrive` and
`data-last` on the section; `line` (default on) adds the decorative `.stage-line` after the h2.

| Section | hold | arrive | last | line |
|---|---|---|---|---|
| Experience | yes | no: it's on the first screen, so it never starts dimmed | | yes |
| Projects, Tech stack | yes | yes | | yes |
| Activity | yes | yes | yes: it never fades out, since the page can end mid-fade | yes |
| Let's talk | | | | no |

`stage-step` goes on what fades as it leaves: each role, the education tile, each tech group, Activity's content, the
buttons under the projects. A project card's `li` (featured, and in the All projects menu) gets `stage-card` instead,
and the fade sits on its glass and its content: opacity on anything around the glass switches its blur off.

**Values**

| | From 1024 px | Below 1024 |
|---|---|---|
| Where a title pins (`--stage-pin`) | 128 px: `--space-edge` under the header, where a nav link lands it | 64: a row right under the header, 12 px padding (`--stage-row-pad`), solid `bg` |
| Room to hold (`--stage-hold`), also the gap to the next section | `clamp(8rem, 20svh, 12rem)`: 180 px at 900 tall (`clamp(12rem, 30svh, 18rem)`, 270, until Fuller page) | none: the section gap |
| The title leaves | the next one pushes it, 32 px apart (`--stage-gap`), and it fades with its section's last piece, as both go under the header | the next row pushes it, no fade |
| Waiting titles (screens under 1088 px tall) | 65% → 100% (from 30% until Fuller page) as their section's top goes from 80 to 50% of the screen (480 to 320 px) | full |
| The line | 2 × 96 px, fills with the section's accent from when the title is a third of the screen from the top (`--stage-fill-start`; the pin until Fuller page) until the next title starts to push it | none |
| The section's number (Fuller page) | 01 to 04 in outline beside the line, 104 px Manrope, 1.5 px in the section's color at 50%: a CSS counter in `.stage-line::before`, with empty alternative text, so screen readers skip it. It counts the sections that show | none |
| Content fades over its last 64 px (`--stage-fade`; 112 until Fuller page: whole roles were gray while still in view) | under the header (64) | under the row (128) |

Under 640 px of height nothing pins, and the page is as before.

**Rules**
- `animation-*` longhands (8.17), both ends of every keyframe (8.31), `animation-duration: 1ms` (Firefox needs one
  above zero).
- No ancestor of a title gets overflow hidden, auto or scroll, a transform, or `contain`: use `overflow: clip`.
- Sections stay directly next to each other in the HTML (2.6): the CSS uses `.stage[data-hold] + section`.
- The first-scroll entrances (8.39) play as things come in, these as they leave, on the same `opacity`. A piece gets its leaving
  fade only once it has played: `stage-end` always holds the opacity, and Chrome starts no transition under it.
- A project card leaves with `card-leave`, `stage-leave` from wherever its pose has it (`--pose-fade`, 4.4) instead of from 100%.
- The scroll-spy (3.3) is unchanged: its line at 40% of the screen matches the handover.

**Added to the brief's CSS**, each for something measured:
- **The page's end.** At 1440 x 900 the page ends with Activity's calendar partly under the header, so it stayed at 45%.
  Every fading piece has a second animation, `stage-end`, that adds the same fade back (`animation-composition: add`) over
  the last `--stage-fade` of the page: a piece still showing where the scrolling ends never dims. The All projects menu
  gets the same at the end of its own scroll.
- **Tall screens.** Tech stack's title ended at 80% at 1024 x 1440. From 1088 px of height the title before the last one doesn't fade, and
  from 1792 none does: the next title pushes it away, 64 px apart. Reduced motion and browsers without scroll timelines
  work the same way.
- **Any heading.** A title is never taller than `--stage-title-max` (13.25rem: the eyebrow, two heading lines, the line).
  With three heading lines the accent line shortens from 96 to 60 px, so every title is gone before it unpins (the
  brief's fade ended 4 px after a two-line one did).
- **The row below 1024** has negative margins that cancel its padding, so the page's layout is exactly as before (8.31).
- **Landing.** `scroll-margin-top` puts a title on its pin at every width. The reload guard in 8.27 is `!important` now, since
  the pins' own margin would have won over it.
- **Tabbing backwards.** Links, buttons and calendar days in a section have a `scroll-margin-top` of `--stage-top` plus
  `--stage-fade` (128 px, 192 below 1024), so a focused control is never under the header or the row, nor faded. Elsewhere
  it's the header plus 16 px. The menu's cards: its bar plus `--stage-fade`.
- **The scroll lock in Firefox** (8.31).
- The rules are for screens only, so a printed page has nothing pinned or faded.

**Measured** (local production build, `qa/pinned/`; Chrome, WebKit 26.6, Firefox 155; main on :4324)
- Firefox 155 has scroll timelines behind a flag: by default titles pin and push each other, with no fades. The fades were tested
  there with the flag on.
- `sweep.mjs`: the page scrolled in 24-40 px steps at 1440, 1024, 768 and 390 by 600, 900, 1080 and 1440, in the three engines (48
  runs), plus reduced motion and Firefox with the flag: titles 0.00 px off their pin, gone before they unpin or meet the
  next, nothing partly faded at the page's end, no horizontal scroll. The same with every heading on one line and on three
  (1440, 1024, 390; Chrome and WebKit), and at 1300, 1900 and 2000 px tall (Chrome).
- `behave.mjs`: `/#section` and nav links land within 1 px of the pin; 26 controls tabbed backwards, the nearest 92 px clear of the header or row
  (12 px on a 600 px tall screen); the menu and the overlay opened and closed at nine scrolls: nothing moves or changes
  opacity.
- `history.mjs`: a reload stays at the top in every frame, with and without a `#fragment`; Back and Forward, also from /projects/,
  and the overlay's own give back the exact `scrollY`.
- `extras.mjs`: without JavaScript titles pin and every piece reaches full opacity; print has nothing pinned; a menu link lands on the
  pin; a viewport going 600 → 700 → 600 px mid-scroll moves nothing.
- `glass.mjs` (hard stripes behind a card): the blur stays on through the fade and leaves with it (sharpness 27, 51, 75% at 25,
  50, 75% faded; WebKit 28, 51, 77%). `hover.mjs`: 1,057 hover values equal main's in Chrome and WebKit.
- `overlay.mjs` with eight projects: cards fade under the bar, none dim at the end. The filter's `behave.mjs` passes.
- `same.mjs`: below 1024, 1,055 element boxes identical to main at seven widths.
- The entrance rules (`rules.mjs`, Chrome and WebKit) pass, with no replays and no layout shift. The skim test misses one or two groups
  per run in WebKit, here and on main (8.50).
- (Corrected in Smooth entrances: this said a card's blur stayed off in WebKit after its first-scroll entrance. It doesn't. The test
  read the pixels where the card was before it rose, just below its edge.)
- Scrolling at 4x CPU (`qa/polish-2i/stress.mjs`, 1440 and 390, two runs each): p95 frame 25.3 ms, 25.9-26.1 on main; the same
  long tasks. Lighthouse mobile, three runs: 100 in every category (FCP 1.0 s, LCP 1.9 s, TBT 0, CLS 0). The page is 73.7 KB
  gzipped (72.6 on main).

### 8.53 Eased wheel scrolling (feat/wheel-easing)
A mouse wheel or trackpad glides the page to a stop. Aarush's decision, and a deliberate change from M1, which dropped
Lenis because it took over scrolling: here it has the wheel and nothing else. `ui/SmoothScroll.astro`, home page only;
lenis 1.3.32.

**The two settings**, in `ui/SmoothScroll.astro`:
- `DISTANCE`, 0.6: how far the page goes for a turn of the wheel. 1 is the browser's own distance; lower is less.
- `LERP`, 0.16: how quickly the page catches up. Lower is looser (0.13, the first version), higher is tighter (0.20). Lenis
  corrects it for the frame rate, so 60 and 120 Hz screens feel the same.

| Input | Who moves the page |
|---|---|
| Wheel, trackpad | Lenis, with `behavior: 'instant'` on every frame of a glide (nothing runs at rest) |
| Mostly sideways swipes | The browser. Lenis cancels any swipe with some vertical drift, and the trackpad's Back would go with it |
| Touch, keys, the scrollbar, find-in-page | The browser |
| Nav links, the logo | The browser (`scroll-behavior: smooth`); Lenis's `anchors` stays off |
| Reload, Back/Forward | Base.astro's script (8.27) |
| Inside the menu and the overlay | The browser (`data-lenis-prevent` on both dialogs) |

**Loading.** Only for `(hover: hover) and (pointer: fine)` without reduced motion, and only after the page's `load` event.
Lenis is a file of its own (10.9 KB gzipped). Astro can't inline a component script that has an `import()` in it, on any
device (8.12), and Vite leaves a broken placeholder in one that hides it, so a one-line `is:inline` script
holds the `import()` (`window.loadLenis`) and the component's script calls it. Lenis's stylesheet isn't used: its stopped
rule sets `overflow` on html, which would override the scroll lock.

**What ends a glide**
- A click on an in-page link or a technology, a scroll key, Tab (it scrolls to what it focuses), a press on the scrollbar,
  Back/Forward, and the scroll lock. Each goes on from where the page is.
- The last half pixel is one step. Crept over, Firefox drew it one device pixel forward, back and forward again. What the
  browser rounds off there (`rest`) goes into the next scroll, and less than half a pixel waits to add up: with
  `DISTANCE` at 0.6, the softest trackpad scrolls otherwise went too far in Chrome, and nowhere in WebKit.
- Reduced motion switched on while the page is open: Lenis is destroyed, and the wheel is the browser's again.

**Two traps**
- `scrollLock.release()` calls `resize()` before `start()`. Locked, the page is one screen tall, and Lenis keeps that height
  for 250 ms after: a wheel turn right after closing the menu or the overlay glided to the top of the page (Chrome, WebKit).
- A wheel turn during a nav link's scroll ends that scroll and has Lenis read the position again. It knew the position of
  the last scroll event, so the page jumped back, by up to 145 px in Chrome and 191 in WebKit (now 0). In Firefox one frame
  can still step back, by up to about 100 px, when the wheel turns while such a scroll is at full speed.

**Measured** (local production build, `qa/wheel-easing/`; Chrome, WebKit 26.6, Firefox 155, real wheel input at 1440; main on
:4342)

| `feel.mjs` | Chrome | WebKit | Firefox |
|---|---|---|---|
| One 400 px turn (the page goes 240): 95% of the way | 317 ms | 331 ms | 315 ms |
| 99% | 483 ms | 514 ms | 490 ms |
| The last pixel | 533 ms | 598 ms | 548 ms |
| Direction changes, five turns | 0 | 0 | 0 |

- Also there: 12 slow turns of 20 px and a 40-event flick never change direction and end where the wheel asked, times 0.6; +800
  then -700 mid-glide turns once and ends at +60. Soft trackpad scrolls, 1 px at a time, 8 or 60 ms apart, up and down, go 72
  of 72 px and 24 of 24.
- `behave.mjs`, every check in the three engines: a nav link clicked mid-glide lands where it does from rest, and Back and Forward
  return to the pixel. The menu, and the overlay from the button, a tile and a tag, opened mid-glide: the page behind doesn't
  move, the dialog scrolls inside, every close gives back the same pixel, and a wheel turn right after moves by what was asked.
  End, Home and Tab mid-glide; a shared `#all-projects` link; reduced motion switched on mid-glide.
- Pinned titles: 0.00 px off their pin on every frame of the glides, at 1440 and 768.
- No Lenis request on an emulated phone (Chrome, WebKit), with reduced motion, on /projects/ or on the 404. Elsewhere one request,
  after `load`.
- `bar.mjs` (Chrome, with a classic scrollbar): grabbed mid-glide, the page follows the bar as it does at rest. Before, the glide won.
- The older suites (`qa/pinned/` history and behave, `qa/smooth-entrances/behave.mjs`) give main's results.
- Lighthouse mobile, three runs each: the same here and on main: performance 99, 100 in the rest (FCP 1.1 s, LCP 2.0 s, TBT 0,
  CLS 0), no Lenis request. The page is 75.5 KB gzipped (74.7 on main).

### 8.54 Phone layout (feat/phone-layout)
The specs are in 4.1 (header and menu), 4.2, 4.3, 4.4, 4.7 and 2.5. Experience & Education is as it was from 640 px,
and everything else from 768.

**Measured** (local production build, `qa/phone-layout/`; Chrome and WebKit 26.6 with touch; main on :4341; browser and phone frames, a
role without a logo, a second degree and a long link note in a throwaway copy, never committed)
- `layout.mjs` at 320, 344, 360, 375, 390, 412, 430, 639, 640, 767, 768 and 1440, on the home page, the open menu, All projects and
  /projects/: no sideways scroll, no text cut off, and below 768 every link and button answers over 44 px, none covering another.
- `exp-phone.mjs` at the eight widths below 640: the roles share one left edge and 40 px logos, with one line between them, 28 px on each
  side, none before the first or after the last. The same without a logo. `edu-phone.mjs` at the same widths: the education tile's
  order, edges and 40 px logo, one course a line, the degree on one line from 344 up. The same with no logo, a GPA and honors.
- `exp-same.mjs` at 640, 768, 1023 and 1440: every box, style and pixel of Experience & Education equals main's (with main's degree
  spelled "Computer Science" too), and the tile's ring shows on hover. One exception, in Chrome: the coursework line sits up to 0.05 px
  over, since its text is in pieces now and Chrome rounds each. `same.mjs` at 768, 1024 and 1440: so do the home page, All projects and /projects/.
- `menu.mjs` at 320, 390 and 767: the X and the bars are on the same pixels as the header's button, and the header's strip doesn't
  change when the menu comes or goes. The panel never steps back; it opens in 450 ms and closes in 500, to the eye. The X, Esc and
  each link: the page keeps its place or lands on the section, the lock is gone, focus is on the menu button. Two and three quick taps turn
  the panel around without a jump. Reduced motion: at once. `frames.mjs` draws both directions at seven moments.
- `perf.mjs` (390, 4x CPU, 20 openings and closings, main's in turn): no dropped frame while the panel moves, here or on main. Opening drops
  the same frames as it starts. Closing, main dropped one as it started to fade; now it comes after the panel is at rest.
- `images.mjs`: the small cards load the smallest file at 1x to 3x (360 px bare for 324 needed at 3x, 320 in a browser frame for 289, 160 in
  a phone for 65), so none was added.
- `regress.sh`: the older suites at 390 (and 320 for the filter) pass as on main: pinned titles, entrances, history, All projects opening and
  closing, the filter.
- Lighthouse mobile, three runs each, the same here and on main: performance 99, 100 in the rest (FCP 1.1 s, LCP 2.0 s, TBT 0, CLS 0). The
  page is 77.0 KB gzipped (76.0 on main).

### 8.55 Measured (Background washes, feat/background-washes)
The spec is in 8.6, the contrast in 8.7. Local production build, `qa/background-washes/`; Chrome, WebKit 26.6 and Firefox 155; 1440, 1920,
1024, 768 and 390; the home page, /projects and the 404; main on :4341.
- `wash.mjs` (content hidden): the brightest pixel is `#02101a` to `#110c1a` (luminance .0046) from 1024 and `#010609` to `#06040a` (.0016)
  below. The middle 30% of the page is pure black at every width. No sideways scroll.
- `rings.mjs`: the largest step between two neighboring 6 px rings around a wash's center, in 8-bit levels: 0.45-0.53 in all three engines at
  1x and 2x. With the falloff as a gradient of the color, Firefox stepped 0.90-0.93, visible rings at five times the brightness
  (Chrome 0.53-0.61, WebKit 0.44-0.49).
- `text.mjs` (Chrome; every text against what's drawn behind it, screen by screen): only two colors' lowest changed, accent-2 7.46 to 7.09 and accent-4
  6.45 to 6.10, both eyebrows at 1024. `hover.mjs`: text on a hovered card or the education tile equals main's (titles aren't read).
- `strip.mjs`: the pinned titles' black strip against the color beside it in the 24 px at each side, the header's own edge left out: at most
  0.84 of a lightness step (L*) at 768 and 0.93 at 390. About 1 is the least an eye can tell apart. With `--out` at 16% alone it was
  1.87 at 390.
- `idle.mjs` (Chrome's trace, 4 s left alone, 1440 and 390, three pages): no paint, raster, layout or running animation, as on main.
- `perf.mjs` (4x CPU, a full scroll, main in turn): no frame over 33 ms, so none dropped, here or on main. p95 18.1-19.0 ms,
  18.3-19.0 on main. Frames over 20 ms: 101 of 5,385, 85 of 5,389 on main, three runs together; within the spread between runs, though
  each run leaned the same way. `dropped.mjs`: raster 10 and 16 ms a scroll at 1440 and 390 (10 and 15 on main).
- Lighthouse mobile, three runs each, the same here and on main: performance 99, 100 in the rest. The page is 77.6 KB gzipped (77.2 on main).

### 8.56 Measured (Tilting project cards, feat/card-lean)
The spec is in 4.4. Local production build, `qa/card-lean/`; Chrome, WebKit 26.6 and Firefox 155; the real two projects, and four temporary ones
in a scratch copy; main beside it.
- `trace.mjs` (every card on every frame, down and back up at 350-600 px a second; 1440, 1024 and 390, plus 768 in Chrome and WebKit, and 700): each goes
  later, next, now, past and back, and only one row is ever `now`. Outside the fade under the header, no opacity jumps. With a plain opacity
  transition Chrome went from 70 to 100% in one frame.
- `behave.mjs`: rocking 10 px either side of each change point never flickers. A click on a link of a `next` or `later` card lands, and the card ends at
  exactly 0°. Tabbing through four cards, each focused one is straight. Reduced motion (also switched on mid-page), no JavaScript and print: all straight.
  At 18 widths from 320 to 1920 there's no sideways scroll, and the nearest corner, the spring's overshoot included, is 2.6 px from the screen's edge (639 px).
- `hover.mjs`: on a card that was leaning, the tilt, glare, link pull, lift, ring and zoom equal main's at six pointer spots on two cards (Chrome, WebKit).
- `glass.mjs` (hard stripes behind the cards, video frames): the glass blurs in every pose: the sharpest step is 14-16 on the straight card, 39-54 on the
  faded ones (the stripes show through the fade), 134-136 with the blur off. The straight card's text equals main's to the pixel level (1x and 2x).
- `menu.mjs`: opening All projects from a tag or the button and closing it moves no card and changes no pose. The filter's `behave.mjs` passes.
- The older suites that expect cards at rest at 100%, or that sample while a card springs, pass with the poses switched off.
- `perf.mjs` (a full scroll at 4x CPU, headed Chrome at 120 Hz, main in turn), frames over 12.5 ms: 2.2% at 1440 (main 0.6) and 1.4% at 390
  (0.3). With four projects 6.6% (0.9), about one point of it the fade. No long tasks, no layout shift. The page is 78.8 KB gzipped (77.6).

### 8.57 Measured (Education card photo, feat/edu-background)
The spec is in 4.3. Local production build, `qa/edu-background/`. (8.56 is the Tilting project cards milestone's.)
- `contrast.mjs` (Chrome; every line against the brightest pixel behind it, 1440 to 320 px, nine widths): the lowest is 4.51:1, "Computer Systems" over the
  lit columns at 1024. Without the halo, and 35% darker instead of 55, that line had 2.03.
- `plain.mjs`: without a photo the tile equals main's to the pixel, at 1440 and 390.
- `tool.mjs` (Chrome, WebKit, Firefox; in a copy of Pages CMS 3.12's frame, from another origin, 680 and 340 px wide): dragging, sliders, arrow keys, a
  pasted line, a wrong line, another photo, and Copy then paste into a field outside the frame: 28 of 28 in each. Not tested in Pages CMS itself.
- `diff.mjs`: the tool's card and the page's are the same picture.
- `perf.mjs` (a full scroll at 4x CPU, headed Chrome at 120 Hz, in turns), frames over 12.5 ms: 5.0%, and 3.5 and 4.2% for main measured twice. No long
  tasks, none over 17.5 ms more often than main. No layout shift. The page is 78.1 KB gzipped (77.6); the photo is 86 KB, loaded lazily.

### 8.58 Light theme (Light mode, feat/light-mode)
Cream instead of black (Aarush). Only colors change: layout, content, fonts, spacing and motion are the same in both themes, and the dark
theme is as it was. The light values are one block in `tokens.css`, `:root[data-theme='light']`; anything not listed there follows from
it or is the same in both. `lightColor()` in `src/lib/tokens.ts` reads them at build time.

**Colors.** The ground and the ink are warm. Each section keeps its color family in an ink that suits paper: since Fuller page (Aarush) each has its own
depth and strength, where one shared depth made the blue, teal and magenta look cold. The ink is deeper and the cards whiter too. Contrast on `bg` / `surface` / `surface-hover`:

| Token | Light | Contrast | Use |
|---|---|---|---|
| `--color-bg` | `#f8f6ef` | | Page |
| `--color-surface`, `-hover` | `#fffefb`, `#ece8db` | | Chips, cards; their hover |
| `--color-text` | `#15110b` | 17.39 / 18.64 / 15.34 | What's cream white in the dark |
| `--color-text-muted` | `#413d34` | 10.00 / 10.72 / 8.82 | |
| `--color-text-subtle` | `#5c574b` | 6.65 / 7.13 / 5.87 | |
| `--color-accent` | `#6239ba` | 6.90 / 7.40 / 6.09 | Violet: Experience, focus ring, active nav |
| `--color-accent-2` | `#1c5abe` | 5.97 / 6.40 / 5.26 | Blue: Projects, link hover. `--color-demo` too |
| `--color-accent-3` | `#13724c` | 5.49 / 5.88 / 4.84 | Green: Tech stack |
| `--color-accent-4` | `#ba1f58` | 5.67 / 6.08 / 5.00 | Raspberry: Activity |
| `--color-accent-5` | `#a84600` | 5.48 / 5.88 / 4.84 | Burnt orange: Contact |
| `--color-github` | `#1a7f37` | 4.70 / 5.04 / 4.14 | GitHub fills |
| `--color-status` | `#007f38` | 4.74 / 5.09 / 4.19 | The users metric's dot |
| `--color-border-strong` | `#8b8674` | 3.37 / 3.61 / 2.97 | Control outlines (3:1) |
| `--color-border`, `-card` | `#cdc5b0`, `#d6ceba` | 1.59, 1.45 on `bg` | Decorative |
| `--color-gh-0` to `-4` | `#e9e5d9` `#ddd3ee` `#b9a4e0` `#8a67cb` `#562fa8` | 1.16 to 8.20 on `bg` | Calendar; the low ones are also given as text, as in the dark (2.2) |
| `--color-on-cta` | `#f8f6ef` | 6.90 on violet, 5.97 on blue | Text on accent fills |

- **Background**: the hero's grid is `--grid-hero` `#e6e0d1`, and the cursor window lights `#e2dccb` lines. No fill, no color, no washes. The patches are `--grid-scatter`
  `#e6e0d1` and the squares 17% of their own brighter colors (`#8b5cf6` `#3b82f6` `#10b981` `#ec4899` `#f97316`): a deep color this thin turns gray on cream (8.6).
- **Glass and frost** (8.8): cream tints under white sheens, with warm, light shadows. The header is 78% cream (55% black in the dark) and 89%
  once scrolled, so a dark screenshot passing under it never takes its text under 4.5:1.
- **Project cards**: each card carries both themes' colors, and its styles pick one. The light ones are made at build time (`card-colors.ts`) from
  the same picks in Pages CMS, before the dark card's lightening: `darkenTo()` lowers the OKLCH lightness, hue kept, until the accent has 6:1 on cream
  and every frame of the title's shimmer 4.5:1 on the hovered card. The glare is a 10% tint (`--glare-blend: multiply`; `screen` can't show on white).
- **Education photo** (4.3): the same crop and blur, washed toward cream (`brightness(1.3) saturate(.65)`, 60% of the opacity its darkness setting
  leaves), with a cream halo. Over a photo, `text-subtle` is `text-muted`.
- **Tech logos**: one more than half under 1.12:1 on the light chip (a white logo) sits on a `--color-logo-dark` plate. None does today.

**The switch** (4.1). One drawing: the sun's disc grows into the moon as a bite slides over it, and the rays turn in, over `--dur-slow-out` on
`--ease-drawer`. Its name says what it does next, "Switch to light mode" or "Switch to dark mode".

**How the theme is chosen** (the head script in `Base.astro`). `html[data-theme]` is set before the first paint, so no page opens in the other theme.
- It's the visitor's own choice (`localStorage.theme`), or else the device's, which it then keeps following, also while the page is open.
- Choosing the theme the device already has clears the choice, which goes back to following the device.
- Other open tabs and pages from the back/forward cache follow. `theme-color` and `color-scheme` change with it. Without JavaScript the site is dark.

**How it changes.** The whole page cross-fades once, as a picture (a view transition, `--dur-slow`), so no color's own transition runs at its own speed
meanwhile; only the switch's icon moves. Under reduced motion, in a hidden tab, or without view transitions it changes at once.
- While it fades, browsers send every click to `<html>`. So a click ends the fade and is passed on to the link or button under it, and ten fast
  clicks count as ten. The switch goes by the theme last asked for, not the one drawn, which is a moment behind.

**No light version**: the washes; the favicon; the link preview image (and /preview/og); /cms/, the Pages CMS tools. They look the same in both.

**Measured** (local production build, `qa/light-mode/`; Chrome, WebKit 26.6 and Firefox 155 at 1440, 768, 390 and 320; main beside it)
- `dark-same.mjs`: dark mode equals main's to the pixel, apart from the header's links: whole pages, scrolled, hovered things, All projects, /preview/og and
  /cms/education/. (Main against itself also differs now and then, by a few corner pixels in Chrome and a slider in WebKit.) Card hover motion equals main's.
- `theme.mjs`: 52 of 52 in each engine: first visit, following the device, the switch by click, tap and keys, reload, /projects, the 404, a second tab, no
  scroll, ten clicks at 0 to 200 ms apart, reduced motion, no JavaScript. `flash.mjs` (every frame of a cold load, in Chrome on a 6x slower CPU and a slow
  network): none shows the other theme.
- `phone.mjs`: from 320 up the header fits with 44 px targets, and the switch fades out and in with the menu.
- `contrast.mjs`, `each.mjs` (text against the darkest 2% of the pixels behind it): all text at rest has 4.5:1 and up but one comma over the photo. In the
  header while a dark screenshot passes under it the lowest is 5.95, in All projects 4.88.
- Under the line, kept as they are (the colors are Aarush's). `options.mjs` measures each worst pixel beside a possible change:

  | Where | Now | Possible change |
  |---|---|---|
  | GitHub's green label, itself hovered on a hovered card | 4.14 | `--color-github: #16702f`, 5.04 |
  | A comma in the coursework line over the photo, at 768 only | 4.44 | The photo at 55% instead of 60, 4.64 |
  | Resume's and the menu button's outline while a dark screenshot passes under the header (3.37 otherwise; the dark theme drops to 1.96) | 2.73 | `--color-border-strong: #7f7a69`, 3.22 |
  | A chosen technology's chip outline in the filter (its text has 14.56) | 2.66 | 60% accent instead of 50, 3.11 |

- Hairlines: where the pointer lights a 1 px grid line behind text, that line's pixels give `text-subtle` 4.13, teal 4.19, amber 4.16, blue 4.40 and GitHub's green 3.71, the same
  exception as in the dark (8.7).
- Lighthouse mobile, three runs each, the same here and on main: performance 99, 100 in the rest. The page is 81.4 KB gzipped (79.2).

### 8.59 Measured (Fuller page, feat/fuller-page)
The page looked empty in both themes, and some colors looked neon on black or cold on cream (Aarush; the design and values are his). What changed is
in 2.1 and 8.3 (colors), 8.6 (grid, squares, washes), 8.8 and 8.37 (tinted cards), 8.39 (entrances), 8.52 (gaps, numbers, titles) and 8.58 (light theme). After the first
version Aarush took the dark theme back to black with much less on it, and asked for nothing in view to turn gray; the numbers below are the final version's.
Local production build, `qa/fuller-page/`; Chrome, WebKit 26.6 and Firefox 155; main beside it.

- `cells.mjs` (every square in the drawn pixels, up to ten widths, both pages, both themes): whole, on the hero grid's lines, 36rem from the center or more, under no text, in all three
  engines. No sideways scroll, and nothing in print. `light-same.mjs`: the dark theme's second round left light pages equal to the pixel, at 1440, 1024 and 390.
- Light mode's `contrast.mjs` (Chrome): every text at rest has 4.5:1 and up in both themes. In the dark All projects menu over the RoomMate screenshot the lowest is 5.52.
  WebKit and Firefox leave the glass's blur out of screenshots, so text on glass is read from video there (`blur-video.mjs`, `menu-video.mjs`).
- `glare.mjs` (the pointer on each text of a hovered card, at the glare's peak), dark: 5.03 at the lowest on both projects, GitHub's green label. On the presets 4.50 to 4.70, and 4.46 on Ice.
- `frames.mjs` (drawn frames while scrolling fast up and down, Chrome and WebKit): no frame shows a role or the education card faint once it's well inside the screen; 4 and 1 before.
- `titles.mjs` (six windows from 1024 x 768 to 2560 x 1300, every 20 px): titles are 24 px apart or more, and none fades while its section's last piece is clear of the header.
- `focus.mjs` (seven windows): the Projects link lands with the first card in focus, and the next takes over as that one's top reaches the header.
- `hover.mjs`: tilt, lift, zoom, title, tags, link pull and glare place equal main's at ten spots (Chrome; WebKit, one glare offset within its easing).
- `work.mjs` (main-thread work in a full first scroll at 4x CPU, four runs in turns): 4.9 ms a frame at 1440 (main 4.7) and 4.0 at 390 (4.1). The first version's slow frames (`perf.mjs`, headed
  Chrome at 120 Hz): 13.9% at 1440 (main 11.6) and 11.1% at 390 (10.0). The final one wasn't timed that way: on a low battery Chrome runs at 30 Hz.
- Under the line, kept as it is (the color is Aarush's): GitHub's green label in the light theme, itself hovered on a hovered card, 3.81 (4.14 on main).
  `--color-github: #16702f` would give about 4.6.
