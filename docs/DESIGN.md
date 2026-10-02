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
| 3 px gradient scroll-progress bar | ADAPT | CSS-only scroll timeline, no spring (2.8, 4) |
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
| Lenis smooth scroll (`html.lenis`) | DROP | Hijacks native scrolling; JS on every frame |
| Full-screen mobile menu, numbered links | ADAPT | Kept with `<dialog>`, shorter stagger |

---

## 2. Design tokens

Tokens live only in `src/styles/tokens.css` and the Tailwind theme. No raw hex in components.

### 2.1 Color (dark only)
M9b replaced M9a's ember, teal and warm neutrals with a cool palette (section 8.1); the rows below show
the current values, with the source of each role.
Site 3 is dark only (no light variables, no `prefers-color-scheme` rule). We ship dark only in v1;
a light theme is an open question in PROGRESS.md.

| Token | Value | Source | Use |
|---|---|---|---|
| `--color-bg` | `#0c0b12` | M9b cool near-black (site 3 `--background` `#0e100f` before) | Page, theme-color |
| `--color-surface-1` | `#14131c` | M9b (was `--color-surface`, site 3 `--bgcard`) | Cards, chips, tooltip, dark logo plate |
| `--color-surface-2` | `#1b1a26` | M9b (was `--color-surface-hover`) | Card hover, footer wordmark |
| `--color-border` | `#2a2838` | M9b (site 3 `--bline` before) | Dividers, card borders (decorative) |
| `--color-border-strong` | `#77748c` | derived; ≥3:1 for UI boundaries, even over the background washes | Outline buttons, card hover border, timeline rule, scrollbar thumb |
| `--color-text` | `#eceaf6` | M9b lavender-tinted off-white (site 3 `--primarytext` before) | Headings, body, off-white fills |
| `--color-text-muted` | `#a9a6bd` | M9b (site 3 `--sectext` before) | Lead, descriptions, chip names |
| `--color-text-subtle` | `#918ea7` | derived; ≥4.5:1 at the brightest background point | Dates, meta, tags, footer |
| `--color-accent` | `#a78bfa` | M9b soft violet (ember in M9a, site 3's violet before) | Eyebrows, current nav/menu item, project title hover, focus ring, selection, caret, Resume sweep, email trace, timeline nodes |
| `--color-accent-2` | `#7dd3e8` | M9b ice cyan (teal in M9a) | Decoration only: gradient start, glow, a wash, education border start |
| `--color-link-hover` | `#c4b5fd` | M9b lavender (teal in M9a, site 3's `--accentb #18a0fb` before) | Nav, footer and ghost link hover |
| `--color-on-cta` | = `--color-bg` | derived (see fail below) | Dark text on accent and off-white fills |
| `--color-highlight` | = `--color-accent` | M9b (was `--color-highlight-yellow`, site 3 `--accenty`) | Impact numbers on project cards; M9c's project colors |
| `--color-status` | `#0ae448` | site 3 `--bgreen` | "Open to internships" dot |
| `--color-github` | `#2da44e` | GitHub's brand green (M9) | GitHub icon fill on hover; GitHub link labels on hover |
| `--color-linkedin` | `#70b5f9` | LinkedIn's dark-mode blue (M9a; `#0a66c2` before) | LinkedIn icon fill and label on hover |
| `--color-demo` | `#60a5fa` | M9b sky blue | Live demo icon fill and label on hover |
| `--color-logo-light` | `#ffffff` | derived (M5a) | White plate behind experience logos with transparency and behind tech logos too dark for their chip; light backdrop on /preview/logos |

Also measured on site 3 and not used: `--bblue #00bad5`, `--bviolet #9d95ff`, `--bpink #fec5fb`,
`--borange #ff8709`, `--green #37c713`, `--accentl #ffffe3` (same as text).

### 2.2 Contrast (WCAG 2.2 AA)
M9b: the current contrast table is in 8.1. The table below is the warm palette's record (M1-M9a),
kept for the adjustments it explains.

Computed with a dependency-free script (relative luminance, WCAG formula). Text needs 4.5:1; UI
boundaries and focus indicators need 3:1.

| Pair | Ratio | Result |
|---|---|---|
| text `#ffffe3` on bg / surface / surface-hover | 18.79 / 17.33 / 15.70 | PASS |
| muted `#d1d1d1` on bg / surface / surface-hover | 12.51 / 11.53 / 10.44 | PASS |
| subtle `#9a9a8b` on bg / surface / surface-hover | 6.70 / 6.18 / 5.60 | PASS |
| accent (ember) `#f0a35e` on bg / surface / surface-hover | 9.19 / 8.47 / 7.68 | PASS |
| accent-2 = link-hover (teal) `#6fb7b0` on bg / surface / surface-hover | 8.25 / 7.61 / 6.89 | PASS |
| yellow / pink / green on bg | 13.21 / 5.87 / 11.10 | PASS |
| logo ring `border #323228` vs logo-light / surface (decorative) | 12.94 / 1.36 | Edge for white plates; logos are decorative |
| on-cta `#0e100f` on accent `#f0a35e` (Resume sweep, primary hover) | 9.19 | PASS |
| bg `#0e100f` on text-colored fill `#ffffe3` (primary button) | 18.79 | PASS |
| focus ring accent vs bg / surface (non-text) | 9.19 / 8.47 | PASS |
| border-strong `#777764` vs bg / surface / surface-hover (non-text) | 4.19 / 3.86 / 3.50 | PASS; 3.38 at the brightest wash point (8.1) |
| **Adjusted:** site 3 CTA text `#ffffe3` on `#18a0fb` | 2.77 | FAIL → use `#0e100f` (6.78) |
| **Adjusted:** site 3 placeholder `#454533` on bg | 1.96 | FAIL → `--color-text-subtle #9a9a8b` (6.70) |
| **Adjusted:** `#ffffe3` on ember fill | 2.04 | FAIL → never put light text on accent fills |
| **Adjusted:** candidate border `#5a5a4a` vs bg | 2.72 | FAIL → `#6b6b5a` (3.52); M9a: `#6b6b5a` falls to 2.95 over a wash → `#777764` |
| `--color-border #323228` vs bg | 1.48 | Decorative only, never the sole boundary of a control |
| github `#2da44e` on bg / surface (icon 3:1, label text 4.5:1) | 5.94 / 5.48 | PASS both: icon fills green, GitHub labels turn green |
| linkedin `#70b5f9` on bg / surface (icon and label) | 8.79 / 8.10 | PASS both: icon fills blue, the LinkedIn label turns blue |
| **Adjusted (M9a):** linkedin `#0a66c2` over a 5% wash / wash + glow | 3.10 / 2.81 | FAIL → LinkedIn's dark-mode blue `#70b5f9` |
| **Adjusted:** outline Resume, light label `#ffffe3` over its accent sweep | 2.04 | FAIL → the fill layer carries its own dark label (9.19), revealed with it |

Tech logos (M6) keep their own colors (Devicon "original" SVGs), so they aren't tokens and can't be
recolored. They're decorative, but each must still be visible on its `surface` chip: at build time
`src/lib/tech.ts` renders the logo at 64 px with sharp and counts the painted pixels under 1.5:1
against `surface`. When that's more than half the logo, it sits on a white `--color-logo-light`
plate. Measured on Devicon: visible logos have at most 11% (PostgreSQL's dark outline 11%, Docker 3%,
the rest 0%); dark ones 83% and up (Astro 83%, Next.js 88%, Prisma and Three.js 100%). In the
placeholder set only Astro gets the plate.

GitHub calendar levels (violet over bg, M9b): L0 `#1f1d2b` 1.18, L1 `#3d3659` 1.74, L2 `#5e518b`
2.82, L3 `#826dc1` 4.58, L4 `#a78bfa` (the accent) 7.20. Low levels sit under 3:1, as on GitHub itself, so the
information is also given as text (total + screen-reader summary, see section 5).

### 2.3 Typography
Site 1 sets the scale (measured). Site 1 declares Inter but never loads it (no `@font-face`),
so on a Mac it renders as system-ui. We self-host Inter so it looks the same everywhere.

| Token | <640 | ≥768 | Family / weight | Site 1 measured | Use |
|---|---|---|---|---|---|
| `display` | 70/70 | 180/180 | Manrope 800 | Clash Display Bold 70/70 → 180/180 | Footer wordmark (aria-hidden) |
| `h1` | 30/36 | 36/40 | Manrope 700 | name 30/36 → 36/40 | Name |
| `h2` | 20/28 | 24/32 | Manrope 700 | section titles 20/28 → 24/32 | Section titles |
| `h3` | 18/28 | 20/28 | Manrope 700 | project title 16/24 → 24/32; site 2 card name 18/28 | Project, role titles |
| `lead` | 16/24 | 20/28 | Manrope 400 | role line 16/24 → 20/28 | Hero one-liner |
| `body` | 16/24 | 16/24 | Inter 400 | 16/24 (cert titles) | Paragraphs, bullets |
| `small` | 14/20 | 14/20 | Inter 500 | meta, dates 14/20 | Dates, descriptors, buttons |
| `eyebrow` | 14/20 | 14/20 | Inter 400 | Inter 300 14/20 olive | Section kicker above h2 (300 → 400: thin strokes break up on dark bg) |
| `caption` | 12/16 | 12/16 | Inter 500 | org names, chips 12/16 | Tags, legend |
| `menu` | 40/44 | — | Manrope 400 | site 3 menu 48/48 w300 | Mobile menu links (smaller so 5 items fit 390×664) |

Letter spacing: normal everywhere (site 1 measured normal, except one decorative line at 1 px).
Measure: body copy max 65ch.

### 2.4 Fonts
| Font | Where seen | License | Plan |
|---|---|---|---|
| Manrope (variable 200-800) | site 1 headings, name | SIL OFL 1.1, free | **Use.** Self-host latin woff2 in `public/fonts/`, preload, `font-display: swap`, metric-matched fallback |
| Inter (variable 100-900) | site 1 UI/meta (declared, not loaded) | SIL OFL 1.1, free | **Use.** Self-host latin woff2, no preload |
| Clash Display | site 1 footer wordmark | **ITF Free Font License: free for commercial use, but closed-source and not redistributable** | **Not used.** Committing its files to a public repo is a gray area. Wordmark uses Manrope 800. Closest OFL alternative if you want that look: Bricolage Grotesque |
| Playwrite | site 1 "fun side" only | SIL OFL 1.1 | Not used (section ignored) |
| Raleway | site 2 | SIL OFL 1.1 | Not used (site 1 owns type) |
| Hanken Grotesk | site 3 | SIL OFL 1.1 | Not used (site 1 owns type) |

No commercial fonts are needed. Font files are downloaded once from the official OFL sources and
committed (OFL allows this). No font npm package, so nothing to ask about.

### 2.5 Spacing
Site 1 uses the Tailwind 4 px scale (measured frequency: 8 ×107, 4 ×78, 16 ×34, 32 ×19, 12 ×17,
40 ×10, 20 ×8, 24 ×5, 64 ×1). Tokens: `1=4 2=8 3=12 4=16 5=20 6=24 8=32 10=40 16=64 24=96`.
- Section gap: 40 px at <640, 64 px at ≥768 (site 1 measured 32-40 px; I lengthen it at desktop
  because we drop the illustrations that separated site 1's sections).
- Section title block → content: 16 px. Card internal padding: 16 px (<640), 20 px (≥768).
- Header height: 64 px (site 1 measured).
- Experience logo circle `--logo-size`: 32 px (<768), 36 px (≥768), switching where the h3 grows to
  20 px. Its top sits at `--type-h3-cap-top`, the top of the title's capitals: Manrope's caps start
  0.337em above the middle of the line, so 7.9 px (<768) and 7.3 px (≥768) below the line's top.
  From 768 the circle spans the title's cap top to the org line's baseline (M5a).
- Gutters: 16 px (<640), 24 px (≥640). Site 1 uses 12 px; 16 px is the minimum comfortable
  touch gutter.

### 2.6 Layout, max width, breakpoints
- Single centered column, **max-width 768 px** including gutters (site 1 `max-w-3xl`, measured
  768 px at 1440). Content width: 720 px at ≥768, viewport − 32 px at <640.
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

### 2.8 Motion
M9a replaced these tokens with the system in section 8.2: fast 150 / base 240 / slow 420 ms, `-out`
partners 1.3x slower (195 / 312 / 546), `--ease-out` for the way in and `--ease-in-out` for the way
back. `--dur-reveal`, `--ease-standard` and `--ease-out-soft` are gone. M1's measured sources, for
the record:

| Token (M1) | Value | Source (measured) |
|---|---|---|
| `--dur-fast` | 150 ms | site 3 nav/footer link color (`.15s`) |
| `--dur-base` | 200 ms | site 2 card bg/border (`.2s`) |
| `--dur-slow` | 300 ms | site 3 row meta shift (`.3s`); CTA sweep measured ~380 ms, shortened |
| `--dur-reveal` | 500 ms | site 3 reveal ~650-800 ms, shortened |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | sites 2 and 3 transitions |
| `--ease-out-soft` | `cubic-bezier(0.21, 0.47, 0.32, 0.98)` | site 3 blur-fade (WAAPI timing) |
| `--stagger` | 40 ms | site 3 menu stagger ~65 ms, hero 100-150 ms steps, shortened |

Reduced motion (`prefers-reduced-motion: reduce`): durations become 0.01 ms, so every hover, press
and copy state swaps instantly (the copy confirmation still reverts after 1.5 s); reveals don't
happen (nothing is hidden), the progress bar and header shadow are off, and `scroll-behavior` is
`auto`.

Scripts read durations from these tokens (`getComputedStyle`), never a copy: the build minifies
`300ms` to `.3s`, so they parse both units.

---

## 3. Interactions

### 3.1 Site 3, everything measured
| # | Effect | Trigger | Property / values | Duration / easing / delay | Verdict | Reason |
|---|---|---|---|---|---|---|
| 1 | Nav link color | hover | `#ffffe3 → #18a0fb` | 150 ms, standard, 0 | KEEP | Cheap, clear feedback |
| 2 | Footer link color | hover (group) | `→ #18a0fb` | 150 ms, standard | KEEP | Same as 1 |
| 3 | Case/project row title | hover (group) | `translateX(0 → 48px)` + color `→ #a374ff` / `#00bad5` | 500 ms, standard | ADAPT | Recolor to accent; slide shrunk to 4 px arrow nudge inside cards |
| 4 | Row meta / metric | hover (group) | meta `+48px`, metric `−48px` | 300 ms, standard | DROP | Large text motion inside a card is distracting |
| 5 | Rounded CTA fill sweep | hover | circle `#18a0fb`, 125% × 150% of button, rises from below to `top: −25%`, width grows to 150% | ~380 ms, accelerating (ease-in) | ADAPT | Resume only (M9): accent fill sweeps in from the left, 300 ms standard, transform only; dark text on the fill (3.3) |
| 6 | Magnetic button | pointer move over CTA | `translate` toward pointer up to ~41 px x / −12 px y, spring overshoot, settles ~500 ms | spring | DROP | Per-mousemove JS; the target moves away from the pointer |
| 7 | Social dock magnify | pointer proximity | icon 40 → 60 px by distance; neighbors 53/46 px | spring | DROP | JS on mousemove, layout shifts, no touch equivalent. M9's brand-color fill takes its place (3.3) |
| 8 | Hero blur-fade entrance | load | opacity 0→1, `blur(6-10px)→0`, `translateY(12px)→0` | 800 ms, `cubic-bezier(.21,.47,.32,.98)`, delays 100-1300 ms | ADAPT | No entrance on h1/lead (LCP); only status pill and avatar fade, 500 ms, no blur |
| 9 | Scroll reveal | element enters view | opacity 0→1, `blur(10px)→0`, `translateY(28px)→0`; resets and replays on every re-entry | ~650 ms, ease-out | ADAPT | Once only, opacity + 16 px, 500 ms soft-out, no blur (`filter` is expensive on big text); starts when a section's top passes 85% of the screen |
| 10 | Scroll progress bar | scroll | 3 px fixed top, `scaleX(progress)`, origin left, gradient violet→cyan→yellow, smoothed | follows scroll | ADAPT | CSS `animation-timeline: scroll()` only, no smoothing JS; hidden if unsupported or reduced motion |
| 11 | Status ping | always | `animate-ping`: scale 1→2, opacity .75→0 | 1 s, `cubic-bezier(0,0,.2,1)`, infinite | ADAPT | Static dot; infinite motion distracts |
| 12 | Fake animated cursors | always | translate loops | 1000 ms linear, infinite; labels 2 s ease-in-out | DROP | Distraction, infinite motion |
| 13 | Hero cell grid hover | hover cell | `opacity → .8` | 150 ms, standard | ADAPT | Static CSS background grid only, no hover |
| 14 | Logo marquee | always | `scroll` keyframe | 40 s linear infinite | DROP | Brief forbids marquee |
| 15 | Border beam / pulse | always | animated border light / pulse | `calc(var(--duration)*1s)` / 2 s infinite | DROP | Decorative infinite motion |
| 16 | Smooth scroll (Lenis) | wheel/touch | eased scroll position | continuous | DROP | Hijacks native scroll; anchors use CSS `scroll-behavior: smooth` |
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

### 3.3 What we build (M9; all CSS unless noted)
M9a retimed everything below to section 8.2's tokens; 8.8 lists the current timing of each effect
(the durations in this table are M9's). Links and buttons share one `ui-transition` utility and an
`interact:` variant (hover with a fine pointer, or keyboard focus) in global.css.

Rules for every effect: movement is `transform`/`translate`/`scale` and fades are `opacity`; the
other properties animated are color (links, the GitHub label), `clip-path` (email envelope fill,
social icon fill) and `stroke-dashoffset` (email border trace and check). Nothing changes layout.
Hover rules sit in `@media (hover: hover) and (pointer: fine)` (Tailwind `hover:` classes use
`(hover: hover)`), and `:focus-visible` plays the same effect plus the focus ring. No custom cursor
(site 3 has none, #22). Every effect turns off or goes instant under reduced motion (2.8), and none
touches the tab order.

| Interaction | What moves | Duration / easing |
|---|---|---|
| Link color (nav, footer, text links) | `color` → `--color-link-hover` | 150 ms standard |
| Active nav item (script) | `aria-current="true"` → accent, header nav and menu | 150 ms standard |
| Resume sweep (`ui/ResumeButton`) | accent fill in from the left, out to the left | 300 ms standard |
| Email hover (`ui/CopyEmailButton`) | right end slides out, copy icon grows from it | 150 ms standard (back after 200 ms) |
| Email hover | accent border trace, top left, clockwise | 500 ms standard |
| Email copied | envelope fill rises; address up and out, "Copied!" up and in | 300 ms standard |
| Email copied | check draws on after the fill | 200 ms standard, 300 ms delay |
| Email copied | hold, then all of it in reverse (check, fill after 200 ms, text) | 1500 ms hold |
| Icon fill (`ui/FillLink`: social links, card GitHub/Live demo) | colored copy of the icon revealed bottom→top, drains down | 300 ms standard |
| Press (all buttons and links styled as buttons) | `scale(.98)` | 150 ms standard |
| Project card | lift 2 px, border brightens (M9a: the 4 px arrow nudge moved to each link, 8.6) | 300 ms ease-out-soft |
| Link arrows (M9a) | every arrow 2 px up-right with its own link's hover or focus | 150 ms in / 195 ms out (8.6) |
| Project card fill | `surface-hover` circle grows from the pointer's entry point, shrinks toward its exit | 500 ms in / 300 ms out, ease-out-soft |
| Project title | grows to 104% from its left edge | 300 ms ease-out-soft |
| Project title color | accent runs through it letter by letter (back from the last letter on leave) | 200 ms standard per letter, spread over 300 ms |
| Section reveal (script) | opacity 0→1, 16 px rise, once | 500 ms ease-out-soft |
| Hero avatar + status | opacity 0→1 on load | 500 ms ease-out-soft, 40 ms apart |
| Scroll progress bar | `scaleX` with page scroll | scroll-linked |
| Header shadow | `--shadow-overlay` opacity 0→1 over the first 64 px of scroll | scroll-linked |
| Menu open | panel opacity; links rise 16 px, 40 ms apart | 200 ms standard; links 300 ms ease-out-soft |
| Menu close | panel fades, links as they are | 200 ms standard |

- **Resume** (`ui/ResumeButton`, M9): every Resume link, `filled` (off-white, hero) or
  `outline` (header, Contact). Hover or keyboard focus sweeps an accent fill in from the left edge;
  leaving drains it back to the left. Filled: an accent layer under the label, `scaleX(0→1)` from
  the left; its dark label is AA on off-white (16.48) and the accent (7.20) at every frame. Outline:
  light text fails on the accent (2.29), so the fill lives in a window that slides in from the left while its
  content (fill + a dark copy of the label, `aria-hidden`) slides the other way by the same amount:
  the label stays put and flips light→dark exactly at the fill's edge. Measured on frozen frames:
  7.20 on the fill (violet, M9b; 9.19 on M9a's ember), 16.48 off it, never light text on the fill. Opens `/resume.pdf` in a new tab.
  (Replaces M1's blue sweep rising from below on the primary button.)
- **Other buttons** (`ui/Button`): primary fills `--color-accent` with `--color-on-cta` text,
  secondary's border and text go accent, ghost text goes link-hover; 150 ms color.
- **Copy-email pill** (`ui/CopyEmailButton`, small vanilla script): the site's one email control,
  in the hero, Contact and the mobile menu. No mailto anywhere.
  - At rest: an outline pill with an envelope and the address. Its box is the grown pill's size
    (287 px: the address plus a 24 px slot for the copy icon), so neighbors never move.
  - Hover or keyboard focus: the outline is two pieces; the right end slides out by the slot
    (transform) as the copy icon scales up from 0 and moves out with it. An accent stroke (an SVG
    rounded rect, `pathLength="1"`) draws around the edge from the top left, clockwise, and reaches
    the moving end just after it lands. Square caps close it without a seam. Leaving reverses it:
    the stroke un-draws, then (after 200 ms, once the stroke has left it) the end slides back and
    the icon shrinks in.
  - Touch or a coarse pointer: no hover, so the pill starts grown with the icon out. Filling the row
    below 640, the pill doesn't grow; the content shifts left by half the slot while the icon is
    out, so address and icon are centered together.
  - Press: copies with the Clipboard API. The envelope's accent fill rises from the bottom
    (`clip-path`), then a dark check draws on (`stroke-dashoffset`); meanwhile the address slides
    up and out of its cell and "Copied!" (accent) slides up in. No crossfade. It holds 1.5 s, then
    plays back: the check un-draws, the fill drains down, the address slides back down. Another
    press only restarts the hold; a press during the playback turns the transitions around where
    they are. `aria-live="polite"` announces "Copied!". The width never changes.
  - Clipboard fails: "Press Ctrl/Cmd+C" slides in instead, the address is selected and the hint is
    announced, for 4 s; copying it that way plays the "Copied!" animation.
  - No JS: a static pill with the address as text (`user-select: all`).
  - Accessible name: "Copy email address <address>".
- **Icon-fill links** (`ui/FillLink`, M9): hover or focus fills the icon with a color from the
  bottom up, like liquid rising (a colored copy of the icon revealed with `clip-path`), and drains
  it back down; the base icon keeps the resting color. The label (and an outline variant's border)
  takes the same color, so every fill color passes 4.5:1 as text (M9a dropped the underline variant
  LinkedIn's old `#0a66c2` needed). Labels show always, or from 640 px only (hero; a 44 px icon
  square below).
  - `ui/SocialLink` is its GitHub/LinkedIn preset: every profile link (hero, Contact, Activity's
    "View profile"). GitHub labels turn GitHub green (6.09), LinkedIn labels LinkedIn's dark-mode
    blue (9.02).
  - Project cards: "GitHub" fills green (label 5.34 on the hovered card), "Live demo" fills its
    globe and label with `--color-demo`, sky blue (M9b, 6.76 on the hovered card). "All repos on GitHub" is the outline variant
    in green: border, icon and label.
- **Project card** (hover with a fine pointer, or keyboard focus inside via `:has(:focus-visible)`),
  everything on the soft-out curve:
  - lift 2 px, border → `--color-border-strong` (300 ms). (M9's 4 px arrow nudge on card hover is
    gone in M9a: each link moves its own arrow, 8.6.) A transparent
    strip reaches 4 px below the card so the lift can't pull it out from under a pointer resting on
    its bottom edge (no hover flicker).
  - The `surface-hover` fill spreads as a circle (`clip-path`) from where the pointer entered and
    shrinks toward where it left (500 ms in, 300 ms out). A small script places the circle before
    it grows and marks the card hovered; keyboard focus, and hover without JS, grow it from the
    center. It sits under the image and text.
  - The title grows to 104% from its left edge (300 ms) while its color runs through it letter by
    letter: each letter 200 ms, staggered over 300 ms whatever the length, draining back from the
    last letter on leave. The letters are split at build time in an `aria-hidden` span; screen
    readers and copy get the plain title from a visually hidden copy. Rest-state renders match the
    unsplit title (no kerning lost).
- **Scroll reveal** (small script, IntersectionObserver, once): the five sections after the hero.
  A section reveals when its top passes 85% of the screen (`rootMargin` -15%, not a 15% threshold:
  15% of a 2000 px section would sit blank for 300 px). The script hides only sections still below
  the screen when it runs, never the target of a `/#link` or anything before it, so nothing visible
  blinks out and nothing is hidden without JS. Hidden sections stay in the tab order; focus inside
  one shows it at once. Print shows everything.
- **Scroll progress bar** and **header shadow**: CSS scroll timelines inside
  `@supports (animation-timeline: scroll())`, written as longhands (the minifier folds
  `animation-timeline` into the `animation` shorthand, which browsers drop). The bar starts at
  `scaleX(0)`, so a page too short to scroll shows nothing.
- **Active nav item** (small script): the section crossing a thin band a third of the way down the
  screen is current; at the very bottom of the page (footer fully on screen) the last section is.
  A followed nav link stays current until the visitor scrolls on their own (wheel, touch, scroll
  keys): Activity and Contact land on the same scroll position at the bottom of the page.
- **Mobile menu** (`<dialog>` + small script): `@starting-style` for the open fade,
  `transition-behavior: allow-discrete` on `display` and `overlay` so the close fade plays; browsers
  without it close instantly.
- **Focus ring**: `outline: 2px solid var(--color-accent); outline-offset: 2px` on `:focus-visible`.

---

## 4. My page, section by section (final order)

Site 1's order is Hero → Career → Skills → Projects → GitHub, and ours keeps that relative order:
Hero → Experience & Education → Projects → Tech stack → Activity → Contact. (M1 put Projects
straight under the hero; Aarush moved them after Experience & Education in M5. The nav follows the
page order.)

**0. Scroll progress bar** (site 3, ADAPT). 3 px, fixed top, z above header, gradient
`--color-accent-2 → --color-accent` (ice cyan to violet, M9b). Hidden under reduced motion.

**1. Header** (site 1 height + site 3 treatment)
- Purpose: orientation, and one-click Resume from anywhere.
- Content: "Aarush Penmetsa" home link · Experience · Projects · Stack · Activity · Contact ·
  **Resume** (`ui/ResumeButton` outline, opens `/resume.pdf` in a new tab). A 3 px scroll progress
  bar sits above it.
- Layout: sticky, 64 px, aligned to the 768 column, `bg/80% + blur(12px)`, 1 px bottom border.
  - 1440/768: all links inline, `small` size, muted → link-hover.
  - 390: name + Resume (compact) + Menu button. Resume stays visible outside the menu.
  - <360: the name shows as initials ("AP"); name + Resume + Menu need 331 px. The full name stays
    as the link's accessible text.
- Interactions: link color 150 ms; active section in accent (`aria-current`); shadow fades in over
  the first 64 px of scroll; menu dialog at <768 (3.3).

**2. Hero** (site 1 structure, site 3 color)
- Purpose: who, what, and the three actions, within 5 seconds.
- Content: 72 px avatar (placeholder until a photo arrives) + status pill (green dot + "Open to
  Summer 2027 internships", TODO confirm wording) · `h1` Aarush Penmetsa · role line "Software
  Engineer · UVA '28" · one-liner (`lead`, muted; option 1 below) · [Resume ↗] (filled) · GitHub
  and LinkedIn `ui/SocialLink`s with visible labels at ≥640 · the copy-email pill (3.3). M8
  replaced M3's Email (mailto) button + icon-only copy button with the pill (BRIEF #5, Aarush's
  call).
- Layout: 1440/768: left-aligned in the column, padding 64 px top / 40 px bottom, faint static
  64 px grid background (the shared `grid-backdrop` utility), bounded by the column and radially
  masked. ≥768: one row, Resume · GitHub · LinkedIn · email pill (670 px in a 720 column; the pill's
  box is always its grown size, so hovering moves nothing). 640-767: the same, with the pill on its own row. 390 (everything below 640): same
  stack, padding 40/32. Row 1: Resume filling the row, then GitHub and LinkedIn as icons (44 × 44
  tap targets). Row 2: the email pill, full width. Visual order is DOM order at every width (Resume,
  GitHub, LinkedIn, email), so the tab order never changes.
- Interactions: no entrance on h1/lead (protects LCP); status pill + avatar fade 500 ms (M9).
- One-liner options (option 1 chosen 2026-10-01):
  1. "Computer science student at UVA who builds full-stack web apps and ML projects end to end."
  2. "I build fast, reliable software at UVA, from full-stack web apps to the ML features inside them."

**3. Experience & Education** (site 1 timeline, ADAPT)
- Purpose: credibility (dates, orgs, education) in a scannable F-pattern.
- Content: eyebrow "Background" + `h2` (no resume link: the sticky header and hero have one) ·
  entries: role (`h3`), org (`small`, muted) · location (subtle), dates (`small`, subtle), 1-2
  impact bullets (`body`, muted), tech tags (`caption` chips, the same `ui/TagList` as project
  cards) · Education: its own tile after the roles (University of Virginia, degree TODO,
  "Expected May 2028", optional "Relevant coursework:" line).
- Dates: stored as "YYYY-MM" or "present", formatted at build time: "May – Aug 2026" (same year),
  "Jun 2024 – Aug 2025", "Sep 2025 – Present", "May 2026" (one month), "Expected May 2028". Screen
  readers hear the dash as "to".
- Order: roles newest first (ongoing, then latest end, then latest start), then the education
  tile(s), same order.
- Layout: vertical list with a 1 px dashed `--color-border-strong` rule on the left and 9 px nodes
  (2 px accent ring, bg fill) centered on the first title line; text indented 24 px; entries 24 px
  apart, 32 px at ≥768. ≥640: dates right-aligned on the title row. <640: dates under the org line
  (source order stays title → org → dates).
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
- Education tile (Aarush, M5): `--color-surface-1`, `radius-md`, card padding (16 → 20), full column
  width, 24 px below the last role (32 at ≥768); same inner layout as a role. With no roles it
  follows the heading at 16 px.
  - Border: 1 px, `--color-accent-2` (ice cyan) on the left, `--color-accent` (violet) on the right
    (M9b; teal and ember in M9a, UVA blue and orange before). The split is offset by 10% of the
    tile's width: accent-2 runs to 60% along the top, the accent from 40% along the bottom. Built as two copies of one real 1 px border (pseudo-elements over the tile's transparent
    border), each clipped to its side, so both colors are always the same thickness.
  - The school name is bold (`small`, 700, muted). Coursework is `small` 14/20 at 400 instead of
    `body`, so the degree reads first.
- Interactions: none (entries and the tile aren't links; the section has no controls). Logos get no
  hover either: the nodes they replace have none, and a hover would signal a link. The reveal comes
  in M9.

**4. Projects** (site 1 content model, our layout)
- Purpose: proof of ability, one click from the nav, right after Experience & Education.
- Content: eyebrow "Featured" + `h2` · 4 equal cards (no featured card), sorted by `order` ·
  a centered "All repos on GitHub ↗" outline button at the end (site 1's "show all" position).
- Card: image (16:10, explicit 720 × 450 box, Astro `<Image>`, top corners rounded to the card),
  `h3` title, role (`small`, subtle), one-line what-and-why (`body`, muted), impact line (number
  in `--color-highlight`, semibold), tech tags (`caption` chips, 1 px decorative border),
  then "GitHub ↗" and "Live demo ↗" as ghost buttons with icons, pinned to the card bottom, or a
  short reason (`small`, subtle) when one is missing.
- Images all load lazily: the section starts below the first screen at 390, 768 and 1440, so the
  LCP is the hero one-liner (M5).
- Layout: 1440/768: 2 × 2 grid, gap 16 px, cards 352 px wide. 640-767: 2 columns. 390: 1 column.
  Cards in a row share a height.
- Interactions (3.3): on hover or keyboard focus inside: lift 2 px, border → `border-strong`, a
  `surface-2` fill spreading from the pointer, the title growing 4% while accent runs through
  it letter by letter. Each link's arrow moves 2 px up-right with that link (8.6). GitHub links fill
  green, Live demo links sky blue (`--color-demo`).

**5. Tech stack** (site 2's static idea, compact chips; Aarush's call after the M6 preview)
- Purpose: skills at a glance, grouped Languages / Frameworks / Tools, as one compact block.
- Content: eyebrow "Tools I use" + `h2` · per group, a small `h3` (`small`, subtle) and a wrapping
  list of chips. Data in `src/data/tech.ts` (name, category, icon file), chips in file order, groups
  in category order, empty groups left out. No descriptors.
- Chip: `surface` fill, 1 px `--color-border` border, `radius-md`, padding 6 × 10, gap 8, 34 px tall:
  logo 20 × 20, then the name (`small`, muted).
- Logos: Devicon 2.17.0 "original" SVGs in their own colors (MIT; files and license in
  `src/assets/tech/`), inlined at build time with gradient ids prefixed per logo (Python's and
  Astro's both use `id="a"`). An SVG with `<script>`, `<style>` or `<foreignObject>`, or a missing
  file, fails the build. Decorative, `aria-hidden`: the name is the text. A logo too dark for the
  chip (rule in 2.2) sits on a 20 px white plate (`radius-sm`) at 14 px.
- Layout: chips wrap with an 8 px gap. Heading → chips 8; groups 16 apart, so the groups read as one
  section. At 1440 and 768 each group is one row; at 390 Frameworks wraps to two.
- Interactions: **none.** The chips aren't links, so no hover (site 2's hover falsely signals a
  click). Nothing in the section is focusable, and nothing moves (no marquee).
- Superseded (M6 first build, before the preview): site 2's 78 px cards with a 56 px tinted tile and a
  2-4 word descriptor, in 3/2/2 columns.

**6. GitHub activity** (site 1, rebuilt; M7)
- Purpose: evidence of steady work.
- Content: eyebrow "On GitHub" + `h2` "Activity" · contribution calendar · "N contributions in the
  last year" (`small`, muted; a visually hidden ", most active in <Month YYYY>" follows) · Less→More
  legend (`caption` subtle, the five level colors, `aria-hidden`) · "View profile ↗"
  (`ui/SocialLink`: GitHub icon fills green, label turns green, name "View profile on GitHub").
- Layout: cells 10 px + 3 px gap, radius 2 (`radius-xs`), one column per week, Sunday on top, colored
  `--color-gh-0` … `--color-gh-4`. ≥768: the whole year, 53 weeks (686 px; 54 if GitHub sends 54).
  <768: the latest 26 weeks (335 px). <368: the latest 22 (283 px), because 26 weeks need a 367 px
  viewport and 360 px phones would scroll sideways. Cropping always drops the oldest weeks ("right-
  aligned" in the M1 spec); the calendar itself stays left-aligned with the heading. Month labels
  (`caption` subtle) sit above the first column whose Sunday is in that month, plus one on the first
  column of a cropped view; a label needs 3 columns before the next and isn't drawn in the last one.
- Footer row: as wide as the calendar (`w-min`), so the legend ends on its right edge. ≥768: one row,
  total · View profile · legend (pushed right); 12 px from the cells to the text. <768: total on the
  first line; the link (pulled 12 px left onto the column edge) and the legend share the second.
- Interactions (M7): the calendar is an ARIA grid (week rows named "Week of March 1, 2026", day
  cells named "3 contributions on March 4, 2026") with one Tab stop, the newest day. Arrow keys move
  by day (up/down) and week (left/right), Home/End jump to the first/last day shown. Hovering,
  focusing, clicking or tapping a day shows its name as a tooltip (`::after`, surface fill, 1 px
  border, `radius-sm`, `caption` text) 6 px above the cell. It slides with the column's place in the
  view (left-aligned on the oldest column, right-aligned on the newest), so it never leaves the
  calendar. Hover: 1 px `text-subtle` outline; focus: the global ring at 1 px offset. With the pointer
  on the calendar only the hovered day's tooltip shows; Esc hides it until the next move (WCAG
  1.4.13). Without JS, hover and click still show tooltips. No motion yet (M9 may fade them in).

**7. Contact** (site 1 footer CTA, ADAPT; M8)
- Purpose: make reaching out effortless.
- Content: eyebrow "Contact" + `h2` "Let's talk" · one short line (`body`, muted, `text-wrap:
  pretty`; `site.contact`, wording TODO) · the copy-email pill (3.3) · LinkedIn ↗ · GitHub ↗
  (`ui/SocialLink`, icon + label) · Resume ↗ (`ui/ResumeButton` outline).
- Layout: left-aligned. ≥768: one row, pill then links (660 px). 640-767: one row won't fit (592 px
  column at 640), so the links take the next row, pulled 12 px left to line the first icon up with
  the pill. <640: the pill fills the row; the three links share the next row in equal thirds (44 px
  tall).
- Interactions: the pill's, the social links' and Resume's (3.3).

**8. Footer** (M8)
- Content: "© <build year> Aarush Penmetsa · Built with Astro" (`small`, subtle; "Astro" links to
  astro.build) · a design-credits line (`caption`, subtle; Aarush's call): "Design inspired by
  prasoon-mahawar.dev, andrijaweb.vercel.app and thegr8binil.me.", each linked (`site.credits`) ·
  decorative wordmark "Aarush" (`display`, Manrope 800, `--color-surface-hover`, `aria-hidden`).
  No source link: the repo is private. No contact links either: Contact ("Let's talk") is always the
  last section, right above (M9 briefly repeated its four controls here; Aarush removed them).
- Layout: a 1 px `border` rule at the top of the column, 24 px above the text; the section gap
  (40/64) above it. The wordmark sits 32 px (40 at ≥768) below and is cut at 0.66em, just above
  the baseline (caps start at 0.16em with line-height 1), so the top two thirds of the letters show
  and the page bottom crops them like site 1. The body is a full-height flex column with a growing
  `main`, so on a short page (404) the wordmark still sits on the bottom edge.
- The wordmark is a `::before` reading `data-wordmark`: decoration (WCAG 1.4.3 exempts it), and
  with no text node Lighthouse's contrast audit doesn't flag its 1.19:1.
- Inline links share the text color, so they're underlined (`border-strong`, 3 px offset); hover →
  link-hover on text and underline, 150 ms.

**9. SEO, icons and link previews** (M8)
- `site` is `https://www.aarushpenmetsa.com` (the apex 308-redirects to www on Vercel).
- Every page: title, description, `theme-color`, Open Graph (type, site name, locale, title,
  description, url, image + type/size/alt) and Twitter (`summary_large_image`, title, description,
  image + alt). Indexable pages get a canonical URL and og:url; `noindex` pages (404, /styleguide,
  /preview/) drop both.
- Home: Person JSON-LD (name, job title, URL, GitHub and LinkedIn as `sameAs`).
- `/robots.txt` (endpoint): allow all, sitemap URL from `site`. `@astrojs/sitemap` lists `/` only;
  /styleguide and /preview/ are filtered out and the 404 is left out by the integration.
- Icons: an "AP" monogram drawn as paths on a 64 px grid (cap height 28, stems 6.5), `text` on a
  `bg` tile with radius 14, over a 4.5 px bar in the scroll-progress gradient (accent-2 → accent). `src/lib/favicon.ts` builds it from the tokens and build-time endpoints emit
  `/favicon.svg`, `/favicon.ico` (16/32/48 PNG entries) and a full-bleed 180 px
  `/apple-touch-icon.png`.
- OG image: `public/og.png`, 1200 × 630, a screenshot of `/preview/og` (dev and preview builds
  only, noindex): the hero's status pill, name (96 px), role line (40), one-liner (30, muted),
  the domain bottom left, the monogram bottom right, a 6 px gradient rule on top and the 64 px grid
  fading in from the right. Regenerate it when the name, status or one-liner changes (steps in
  `src/previews/og.astro`).

**10. 404** (M8)
- Header, then the hero's type and grid backdrop, centered in the space above the footer: eyebrow
  "Error 404", `h1` "Page not found", one `lead` line, [Back to home] (primary) and [See projects]
  (secondary, `/#projects`), then the footer. `noindex`; Vercel serves it with a 404 status.

---

## 5. Wireframes

### 1440 (768 column centered; 336 px margins not drawn)
```
┌──────────────────────────────────────────────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 3px progress      │
│ Aarush Penmetsa     Experience Projects Stack Activity Contact  (Resume ↗)   │ 64 sticky
├──────────────────────────────────────────────────────────────────────────────┤
│  (◯) ● Open to Summer 2027 internships                                       │
│  Aarush Penmetsa                                         (h1 36/40)          │
│  Software Engineer · UVA '28                                                  │
│  One-liner in lead 20/28, muted, max 65ch ......................             │
│  [ Resume ↗ ]  ◯ GitHub ↗  ◯ LinkedIn ↗  [ ✉ penmetsa.aarush@gmail.com ]     │
│                                         (faint static grid, fades out)       │
├──────────────────────────────────────────────────────────────────────────────┤
│  Background                                                                  │
│  Experience & Education                                                      │
│  ┆                                                                           │
│  ◉ Role (h3)                                             Sep 2025 – Present  │
│  ┆ Org · City, ST                                                            │
│  ┆   • Impact bullet with a number                                           │
│  ┆ [ts] [react]                                                              │
│  ◉ Role (h3)                                                 May – Aug 2026  │
│    Org · City, ST · bullets · tags                                           │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │ education tile
│  │ Degree (TODO)                                        Expected May 2028 │  │
│  │ University of Virginia · Charlottesville, VA                           │  │
│  │ Relevant coursework: ...                                               │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────┤
│  Featured                                                                     │
│  Projects                                                (h2 24/32)          │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐          │
│  │ [ image 16:10  352×220 ]     │  │ [ image 16:10 ]              │          │
│  │ Title (h3 20/28)             │  │ Title                        │          │
│  │ What it is and why.          │  │ What it is and why.          │          │
│  │ ▲ 40% faster (highlight)     │  │ ▲ impact                     │          │
│  │ [ts] [react] [postgres]      │  │ [py] [fastapi]               │          │
│  │ GitHub ↗   Live demo ↗       │  │ GitHub ↗   Live demo ↗       │          │
│  └──────────────────────────────┘  └──────────────────────────────┘          │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐          │
│  │ ...                          │  │ ...                          │          │
│  └──────────────────────────────┘  └──────────────────────────────┘          │
├──────────────────────────────────────────────────────────────────────────────┤
│  Tools I use                                                                  │
│  Tech stack                                                                   │
│  Languages                                                                    │
│  [▣ Python] [▣ TypeScript] [▣ Java]                       34 px chips, wrap   │
│  Frameworks                                                                   │
│  [▣ React] [▣ Astro] [▣ Tailwind CSS] [▣ FastAPI] [▣ Spring Boot] [▣ PyTorch] │
│  Tools                                                                        │
│  [▣ PostgreSQL] [▣ Git] [▣ Docker]                                            │
├──────────────────────────────────────────────────────────────────────────────┤
│  On GitHub                                                                    │
│  Activity                                                                     │
│   Oct  Nov  Dec  Jan  Feb  Mar  Apr  May  Jun  Jul  Aug  Sep                  │
│  ▪▪▫▪▪▪▫▫▪▪▪▪▪▫▪▪▪▪▪▪▫▪▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▪▪▫▪▪▪▪ (7 rows × 53)      │
│  N contributions in the last year · View profile ↗        Less ▫▪▪▪▪ More     │
├──────────────────────────────────────────────────────────────────────────────┤
│  Contact                                                                      │
│  Let's talk                                                                   │
│  One short line.                                                              │
│  [ ✉ penmetsa.aarush@gmail.com ]  ◯ LinkedIn ↗  ◯ GitHub ↗  ( Resume ↗ )       │
├──────────────────────────────────────────────────────────────────────────────┤
│  © 2026 Aarush Penmetsa · Built with Astro                                    │
│  Design inspired by prasoon-mahawar.dev, andrijaweb.vercel.app and …          │
│  A A R U S H  (180px wordmark, cropped, decorative)                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 390 (16 px gutters, 358 px content)
```
┌──────────────────────────────────┐
│▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░│ 3px
│ Aarush P.        (Resume) [Menu] │ 64 sticky
├──────────────────────────────────┤
│ (◯) ● Open to Summer 2027 intern…│
│ Aarush Penmetsa       (h1 30/36) │
│ Software Engineer · UVA '28      │
│ One-liner, lead 16/24, muted,    │
│ wraps to 2-3 lines.              │
│ [      Resume ↗      ]  ◯   ◯    │ 44 px tall; GitHub, LinkedIn icons
│ [ ✉ penmetsa.aarush@gmail.com  ] │ email pill, full width
├──────────────────────────────────┤
│ Background                       │
│ Experience & Education           │
│ ◉ Role (h3)                      │
│ ┆ Org · City, ST                 │
│ ┆ Sep 2025 – Present             │
│ ┆ • Impact bullet                │
│ ◉ Role (h3) ...                  │
│ ┌──────────────────────────────┐ │ education tile
│ │ Degree (TODO)                │ │
│ │ University of Virginia · …   │ │
│ │ Expected May 2028            │ │
│ └──────────────────────────────┘ │
├──────────────────────────────────┤
│ Featured                         │
│ Projects              (h2 20/28) │
│ ┌──────────────────────────────┐ │
│ │ [ image 16:10  358×224 ]     │ │
│ │ Title (h3 18/28)             │ │
│ │ What and why.                │ │
│ │ ▲ impact                     │ │
│ │ [ts] [react]                 │ │
│ │ GitHub ↗  Live demo ↗        │ │
│ └──────────────────────────────┘ │
│ ┌ ... 3 more cards, stacked ───┐ │
├──────────────────────────────────┤
│ Tech stack                       │
│ Languages                        │
│ [▣ Python] [▣ TypeScript] [▣ Java]│
│ Frameworks                       │
│ [▣ React] [▣ Astro] [▣ Tailwind] │
│ [▣ FastAPI] [▣ Spring] … (wrap)  │
│ Tools                            │
│ [▣ PostgreSQL] [▣ Git] [▣ Docker]│
├──────────────────────────────────┤
│ Activity                         │
│  Apr  May  Jun  Jul  Aug  Sep    │
│ ▪▪▫▪▪▪▫▫▪▪▪▪▪▫▪▪▪▪▪▪▫▪▪▪▪▪ (26w) │
│ N contributions in the last year │
│ Less ▫▪▪▪▪ More                  │
├──────────────────────────────────┤
│ Let's talk                       │
│ One short line, wraps.           │
│ [ ✉ penmetsa.aarush@gmail.com  ] │ full width
│ ◯LinkedIn↗ ◯GitHub↗ (Resume ↗)   │ equal thirds
├──────────────────────────────────┤
│ © 2026 Aarush Penmetsa · Built … │
│ Design inspired by … (wraps)     │
│ AARUSH (70px, cropped)           │
└──────────────────────────────────┘

Menu open (<dialog>, full screen):
┌──────────────────────────────────┐
│ Aarush P.                    [✕] │
│                                  │
│ 01  Experience      (menu 40/44) │
│ 02  Projects                     │
│ 03  Stack                        │
│ 04  Activity                     │
│ 05  Contact                      │
│ ──────────────────────────────── │
│ Resume ↗                         │
│ [ ✉ penmetsa.aarush@gmail.com  ] │ the copy pill, full width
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
  `contributionLevel` (`NONE`, `FIRST_QUARTILE` … `FOURTH_QUARTILE`) maps to 0-4.
- Output `src/data/github.json`:
  `{ fetchedAt, login, total, weeks: [[{ date, count, level }]], pinned: [{ name, description, url,
  stars, language }] }`, one day per line. It's validated before writing: 52-54 weeks of consecutive
  days, every week but the first starting on Sunday, whole counts, levels 0-4, the right login.
  Pinned repos are fetched (up to 6) but not shown: site 1 has none (M7; the profile has 0 today).
- Failure handling, so it never fails the build: no token, network error, 15 s timeout, non-200,
  GraphQL errors or data that doesn't validate all log a `[github] warning:` and exit 0. It keeps the
  existing `github.json` if that validates; otherwise it copies `src/data/github.seed.json` (a real
  snapshot, committed in M7). `github.json` is git-ignored, so on Vercel the fallback is the seed. If
  neither file exists the section renders without the calendar (just "View profile"). The page loads
  `github.json`, or the seed when the script hasn't run yet (a dev server or `astro check` on a fresh
  clone); data for a login other than `site.github.username` fails the build with a fix-it message.
- Rendering: src/lib/github.ts builds the columns, labels and summary at build time;
  src/components/Activity/ renders them as static HTML (4.6). The only script is the grid's arrow-key
  navigation (~40 lines).
- Secrets: `.env` locally (git-ignored; `.env.example` lists the variable); Vercel env var
  `GITHUB_TOKEN` for Production and Preview. A real environment variable wins over `.env`, so
  `GITHUB_TOKEN= npm run build` forces the fallback.
- Freshness (M10): a daily scheduled GitHub Action calls a Vercel deploy hook (URL kept in Actions
  secrets).
- Differences from site 1, on purpose: no third-party API, no client-side fetch, violet levels
  instead of gray, a 26-week view on phones (22 below 368 px) instead of a clipped full year, and
  tooltips that work from the keyboard and on touch.

---

## 7. Hireability checklist
(Same list as docs/BRIEF.md; QA checks every milestone against it.)
1. In 5 seconds a visitor knows who I am, what I build, and that I'm open to internships (name,
   role, one-liner above the fold at 390 and 1440).
2. Projects are one click from the nav; on the page they follow Experience & Education.
3. The resume opens in one click from anywhere (sticky header, hero).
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

## 8. Color and motion system (M9a, M9b)

One palette and one set of motion rules for the whole site. M9a built the system (motion, background,
glass, indicator); M9b replaced its colors with the cool palette below. This section wins over 2.1's
accent, 2.2, 2.8 and the timings in 3.3. Contrast is computed with the WCAG formula, as in 2.2.

### 8.1 Palette (M9b)
Cool neutrals with a faint violet-blue tint, a soft violet accent and an ice-cyan second accent,
applied to every color on the site. Tokens are named by role, never by hue, so a future palette
change touches only tokens.css (M9b renamed `surface` → `surface-1`, `surface-hover` → `surface-2`,
`highlight-yellow` → `highlight`, `--wash-teal` / `--wash-ember` → `--wash-top` / `--wash-bottom`).
Milestone 9c builds the project accent colors from this palette (`--color-highlight` and
`--wash-projects` are where they plug in).

| Token | Value | On bg / surface-1 / surface-2 | Use |
|---|---|---|---|
| `--color-bg` | `#0c0b12` | | Page, theme-color, dark text on fills (`on-cta` aliases it) |
| `--color-surface-1` | `#14131c` | 1.06 vs bg | Cards, chips, tooltip, dark logo plate |
| `--color-surface-2` | `#1b1a26` | 1.14 vs bg | Card hover, footer wordmark |
| `--color-border` | `#2a2838` | 1.36 / 1.28 / 1.19 | Decorative hairlines, never the only edge of a control |
| `--color-border-strong` | `#77748c` | 4.35 / 4.09 / 3.81 | Control edges, timeline rule, grid lines (33%), scrollbar thumb |
| `--color-text` | `#eceaf6` | 16.48 / 15.50 / 14.45 | Headings, body, the Resume and 404 fills |
| `--color-text-muted` | `#a9a6bd` | 8.28 / 7.79 / 7.26 | Lead, descriptions, chip names |
| `--color-text-subtle` | `#918ea7` | 6.18 / 5.82 / 5.42 | Dates, meta, tags, footer |
| `--color-accent` (violet) | `#a78bfa` | 7.20 / 6.77 / 6.31 | Eyebrows, current nav and menu item, focus ring, selection, caret, Resume sweep, email trace and fill, timeline nodes, card title hover, spotlight |
| `--color-accent-2` (ice cyan) | `#7dd3e8` | 11.52 / 10.84 / 10.11 | Decoration only: gradient start, glow center, lower-right wash, education border start. Never a link color or a fill, so it can't be confused with the demo blue |
| `--color-link-hover` (lavender) | `#c4b5fd` | 10.61 / 9.98 / 9.31 | Nav, footer and ghost link hover; lighter than the accent, so hovered and current links stay apart |
| `--color-highlight` | = accent | 6.77 / 6.31 on the cards | Impact numbers (M9c: project colors) |
| `--color-status` | `#0ae448` | 11.38 / 10.71 | "Open to internships" dot (unchanged) |
| `--color-github` | `#2da44e` | 6.09 / 5.73 / 5.34 | GitHub icon fill and label (fixed brand color, unchanged) |
| `--color-linkedin` | `#70b5f9` | 9.02 / 8.48 | LinkedIn icon fill and label (fixed, dark-mode blue; `#0a66c2` is 3.45 on bg) |
| `--color-demo` | `#60a5fa` | 7.70 / 7.25 / 6.76 | Live demo globe and label (new in M9b; was link-hover teal) |
| `--color-gh-0` … `4` | `#1f1d2b` `#3d3659` `#5e518b` `#826dc1` `#a78bfa` | 1.18 / 1.74 / 2.82 / 4.58 / 7.20 on bg | Calendar levels, violet (OKLab steps from L0 to the accent) |

Removed: `--color-highlight-pink` (unused), and M9a's `--color-highlight-yellow` (now `highlight`).
Not yet built: `--color-live` (M10a's live users dot); it should be a green that clears 3:1 on
surface-1 (`--color-status` measures 10.71). The placeholder org logos in src/assets/logos/ (teal
square, navy and orange wide mark) stand in for other organizations' brand colors and keep them, like
the Devicon tech logos.

Gradients run ice cyan → violet (accent-2 → accent), left to right: the scroll progress bar, the
favicon bar, the OG image's top rule (public/og.png regenerated) and the education tile's border,
which keeps its offset split (accent-2 along the left and the top to 60%, the accent along the right
and the bottom from 40%). The icon links carry `?v=<hash of the icon>`, so a cached favicon (Safari
keeps them a long time) is refetched when the palette changes it.

Also set in M9b: `scrollbar-color` (border-strong thumb on bg; color only, measured: no width change
with macOS overlay scrollbars) and `caret-color` (accent) on `<html>`.

Derived values live in tokens.css `:root`, mixed from the tokens above (no new hex):

| Name | Recipe | Result | Use |
|---|---|---|---|
| `--grid-line` | border-strong at 33% | `#2f2e3a` on bg | Hero grid lines; translucent, so a wash tints them |
| `--spot-line` / `--spot-fill` | accent at 22% / 2.5% | | Spotlight grid lines and fill |
| `--wash-top` / `--wash-bottom` | accent / accent-2 | | Top-left and lower-right washes |
| `--wash-projects` | accent-2 35% + accent 65%, OKLab | periwinkle `#9da6f5` | Wash behind the projects (M9c: project colors) |
| `--indicator-fill` | accent 14% over bg, opaque | `#221d32`: accent text 5.98, link-hover 8.82, text 13.70 | Sliding pill |
| `--indicator-ring` | accent 60% over bg (was 55%) | `#69589d`, 3.25 vs bg | Pill edge (non-text 3:1; 55% would be 2.89) |
| `--glass-tint` | bg at 62% | | Header glass (blur and saturation unchanged) |
| `--glass-highlight` | white at 9% | | 1 px inner top line on glass |
| `--frost-top` / `--frost-bottom` | surface-1 at 90% / 80% | | Faux frost gradient |

Contrast, every text and UI pair (WCAG 2.2: text 4.5:1, UI parts and focus 3:1). "Worst case" is
the budget point below; the real brightest point is dimmer (8.9).

| Pair | bg / surface-1 / surface-2 / worst case | Needs | M9a |
|---|---|---|---|
| Text | 16.48 / 15.50 / 14.45 / 12.73 | 4.5 | 18.79 on bg |
| Muted | 8.28 / 7.79 / 7.26 / 6.40 | 4.5 | 12.51 |
| Subtle | 6.18 / 5.82 / 5.42 / 4.78 | 4.5 | 6.70 |
| Accent as text (eyebrows, current item, title hover, copy icon) | 7.20 / 6.77 / 6.31 / 5.56 | 4.5 | 9.19 |
| Link hover | 10.61 / 9.98 / 9.31 / 8.20 | 4.5 | 8.25 |
| Highlight (impact numbers), on surface-1 / surface-2 | 6.77 / 6.31 | 4.5 | 12.18 |
| Demo blue (label and globe), on surface-1 / surface-2 | 7.25 / 6.76 | 4.5 | 7.61 (teal) |
| GitHub green (label and icon) | 6.09 / 5.73 / 5.34 / 4.71 | 4.5 | 5.94 |
| LinkedIn blue (label and icon), bg / surface-1 / worst case | 9.02 / 8.48 / 6.97 | 4.5 | 8.79 |
| Dark label on the accent (Resume sweep, selection, 404 hover, email check) | 7.20 | 4.5 | 9.19 |
| Dark label on off-white (Resume filled, skip link, 404 primary) | 16.48 | 4.5 | 18.79 |
| Accent text on the indicator pill | 5.98 | 4.5 | 7.24 |
| Border-strong (outline buttons, email pill, card hover, timeline rule) | 4.35 / 4.09 / 3.81 / 3.36 | 3 | 4.19 |
| Focus ring (accent) | 7.20 / 6.77 / 6.31 | 3 | 9.19 |
| Indicator ring | 3.25 vs bg | 3 | 3.50 |
| Timeline node ring (accent) | 7.20 vs bg | 3 | 9.19 |
| Education border, accent-2 / accent side (decorative) | 11.52 / 7.20 vs bg | 3 | 8.25 / 9.19 |
| Status dot on the frosted pill | 10.71 vs surface-1 | 3 | 10.23 |
| Light text on the accent (never used) | 2.29 | | why fills carry a dark label |
| Border hairline (decorative only) | 1.36 / 1.28 | | never the only edge of a control |

**Background budget.** Washes, the breathing glow, the spotlight fill and the grain stack. Worst
case (the top wash and the glow at their peaks on the same spot, plus the spotlight fill and the
grain's brightest pixel): `#232535` (luminance 0.019); every pair above passes on it. Caps: the
violet top-left wash 7% at its center, the cyan lower-right wash 6%, the periwinkle projects wash 5%,
the breathing glow 5% at its peak, spotlight fill 2.5%, grain ±1%. Cool colors read dimmer than
M9a's ember on the same background, so the wash peaks are higher than M9a's 5 / 5 / 4%. Grid lines
are 1 px hairlines, not text backgrounds.

### 8.2 Motion tokens
| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 150 ms | Colors, arrows, press, small slides |
| `--dur-base` | 240 ms (was 200) | Indicator glide, fades, underline |
| `--dur-slow` | 420 ms (was 300) | Sweeps, fills, reveals, larger moves |
| `--dur-fast-out` / `--dur-base-out` / `--dur-slow-out` | × 1.3: 195 / 312 / 546 ms | Hover-out and reversals |
| `--stagger` | 40 ms | Lists (menu links, hero fade) |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances and hover-in |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Reversals, hover-out, loops |
| `--dur-breathe` | 8 s | Breathing glow, one full cycle |
| `--dur-drift-1/2/3` | 72 / 84 / 66 s | Wash drift, one full cycle each (different, so they never sync) |
| `--spot-size` | 360 px | Spotlight diameter |
| `--spot-lag` | 70 ms | Spotlight smoothing time constant (read by the script) |

Retired (every use migrated): `--dur-reveal`, `--ease-standard`, `--ease-out-soft`. `ease-out` and
`ease-in-out` are our values: Tailwind's defaults are reset in tokens.css.

Rules:
- In with the plain duration and `--ease-out`; out with the `-out` duration and `--ease-in-out`.
  In CSS the "in" transition sits on the active selector, the "out" one on the resting selector.
- New M9a motion is transform and opacity only, plus the indicator's text color (the brief asks for
  it). M9's approved color, clip-path and stroke-dashoffset effects stay as they are.
- Only the background moves on its own (breathing glow, wash drift), plus M10a's live dot.
- Reduced motion: durations become 0.01 ms (as before), so states change instantly. The background
  is static (no drift, no breathing, no spotlight), the indicator jumps, arrows don't move.

### 8.3 Background: reactive grid glow
`src/components/Background/Background.astro`, first in `<body>` (Base layout, so the 404 has it too).
`<body>` is positioned and isolated, so these layers sit at z-index -1 above its background color and
below all content. All `aria-hidden`, no pointer events. Bottom to top:

1. **Washes.** One layer over the whole document (absolute, `overflow: hidden`, `contain: strict`,
   so it can never add horizontal scroll). Three radial gradients `max(56rem, 90vw)` across with
   long feathered stops (100, 92, 70, 40, 14, 0% of the color), no `filter: blur`: the violet
   `--wash-top` centered at 12% across and just below the hero (`--wash-top-peak` 7%), the
   periwinkle `--wash-projects` at 70% across on the middle of `#projects` (5%; measured on load and
   resize, 42% of the page without JS; M9c points it at the project colors), and the ice-cyan
   `--wash-bottom` at 88% / 80% (`--wash-bottom-peak` 6%). M9a had teal, yellow and ember at 5, 4
   and 5%. Each
   drifts by `transform` along three waypoints (about 2-6vw and 2-6rem) on its own ease-in-out loop
   (`--dur-drift-1/2/3`: 72 / 84 / 66 s).
2. **Breathing glow.** In the same layer, behind the hero's name block (a third of the way into
   the column, 10rem below the header), 40rem across (26rem below 768): ice cyan at the center into
   violet, then transparent, at `--glow-peak` 5%. An inner layer breathes: scale 0.94 → 1.06 and
   opacity 0.6 → 1 and back over `--dur-breathe` (8 s), ease-in-out.
3. **Spotlight** (fine pointers, JS). A viewport-fixed `--spot-size` (360 px) window with a static
   feathered radial mask, holding a 2.5% violet (accent) fill and the hero's 64 px grid drawn in
   `--spot-line`. The script reads the hero grid's position (`.grid-backdrop::before`) and shifts the
   grid inside the window so its lines land exactly on the hero's, and snaps both to whole device
   pixels so the lines stay sharp. Under the hero's translucent lines it brightens them; elsewhere it
   reveals the grid faintly around the cursor. Window and grid move by `transform` only (no
   mask-position repaint), through the pointer loop (8.7): it trails the pointer (exponential
   smoothing, `--spot-lag` 70 ms), fades in on the first move (base, ease-out) and out when the
   pointer leaves the window (base-out, ease-in-out), and the loop sleeps once it settles.
   `will-change` only while it's showing.
4. **Grain.** A viewport-fixed layer tiled with `--grain-image`, a 160 px grayscale SVG noise
   (inline data URI) as white with alpha, at `--grain-opacity` 2%: it adds 0.2-1.8% white, enough to
   break up 8-bit banding in the washes. Static.
5. **Hero grid** (the existing `grid-backdrop`, in the page content above the layers). Same 64 px
   geometry and radial fade; its lines are `--grid-line`, the same color as before on plain bg, and
   tinted where a wash passes under them.

Touch or coarse pointers: no spotlight. Hidden tab (`visibilitychange`) and the open mobile menu:
the loops pause, and the pointer loop stops while hidden. Reduced motion: washes and glow stand still
at their starting point, no spotlight. No JS: washes, glow and grain as in CSS, no spotlight.

### 8.4 Glass and faux frost
- **Glass** (backdrop-filter; at most 3 elements on a page, 1 used in M9a): the header. Blur 20 px
  plus saturate 170%, `--glass-tint`, a 1 px `--glass-highlight` line inside the top edge, the
  existing scroll-linked shadow, and the grain tile at 3%. `@supports not (backdrop-filter: blur())`:
  bg at 92%, no blur. The mobile menu panel stays opaque: it's full screen, the most expensive blur
  on a phone, over moving washes.
- **Faux frost** (no backdrop-filter, since blurring over a moving background lags): a
  `--frost-top` → `--frost-bottom` gradient, a 1 px white 6% inner top highlight and the existing
  border. M9a: the education tile, tech chips and the hero status pill. M9c: project cards. Subtle
  text on frost at the worst-case wash point: 5.62 (M9b).
- Risk for M9c (real project screenshots): over a pure-white area under the header, the 62% tint
  puts muted nav text at 2.34:1 with M9b's muted (3.50 with M9a's) and text at 4.67. A 75% tint gives
  3.83, 80% gives 4.62. Today's placeholders are dark, so nothing fails; if the real screenshots are
  light, raise `--glass-tint` to 80%.

### 8.5 Sliding indicator (`ui/SlidingIndicator`)
- Wraps any row of links or buttons. The active item is the one with `aria-current` (not "false"),
  `aria-pressed="true"` or `aria-selected="true"`; a MutationObserver watches those attributes, so
  the scroll-spy, a click or project filter chips only set ARIA and the indicator follows.
- Pill: 32 px tall, the item's width, `--indicator-fill` with a 1 px `--indicator-ring`. Built from
  three pieces (two end caps that translate, a middle that scales on x), so the round ends and the
  ring never stretch. FLIP: measure the old box, set the new one, invert with transforms, play.
  No `will-change`: a running transform transition gets its own layer anyway (a flag that set it
  stuck after interrupted glides in testing, so it's gone).
- Glide: base, ease-out. A new target mid-glide retargets from where the pill is (rapid clicks).
  Appearing (no active item → one, e.g. leaving the hero): fades in where it lands, base, ease-out.
  Disappearing (back to the hero): fades out in place, base-out, ease-in-out.
- Text: the arriving item takes the accent (base, ease-out, a quarter of base in, 60 ms, so it lands with
  the pill); the item it left goes back to muted (fast-out, ease-in-out). Hover or keyboard focus on
  other items: link-hover (lavender); the current item keeps the accent. One `section-link` utility (global.css) styles
  the header nav and the menu links alike.
- Geometry is measured when the active item changes and on resize (ResizeObserver on the row and its
  items: font swap, breakpoints). A resize mid-glide snaps to the new box without a transition.
- Header: the existing scroll-spy (band a third down the screen, last section at the bottom, a
  clicked link stays current until the visitor scrolls) sets `aria-current`, so after a click the
  pill goes straight to the clicked item. The mobile menu keeps text color only (it closes on click).
- Reduced motion: it jumps. No JS: no pill and no `aria-current`, plain links.

### 8.6 Link arrows
- Every up-right arrow next to a link: ResumeButton (both copies in the outline variant, so the
  sweep's dark label stays aligned), FillLink (GitHub, LinkedIn, the project cards' GitHub and Live
  demo, All repos, View profile), ui/Button (404) and the menu's Resume link. Footer links have no
  arrows and stay as they are.
- Hover with a fine pointer, or keyboard focus on the link: `translate: 2px -2px` (2.8 px along the
  arrow), fast, ease-out; back with fast-out, ease-in-out. One shared rule on `[data-arrow]`. It uses
  `translate` on the arrow alone, so it adds to the link's fill, sweep and press.
- Project cards: the card-hover 4 px sideways nudge goes; card links use the shared nudge.
- Reduced motion: no movement.

### 8.7 Pointer loop (`src/scripts/pointer-loop.ts`)
- One `requestAnimationFrame` loop for every pointer-driven effect: the spotlight now, the card tilt
  and magnetic links in M9c.
- `subscribe({ element, measure, frame })` returns an unsubscribe function. `frame(state, dt)` gets
  the pointer (client x/y, inside the window or not) and the page scroll (kept from scroll events,
  so a frame never reads layout), and returns true while it still needs frames (for example while
  smoothing settles). `wake()` asks for a frame.
- Listeners are passive: `pointermove` (mouse and pen), the pointer leaving the window
  (`pointerout` with no related target), `scroll`, and a ResizeObserver on `<html>` (window
  resizes, fonts swapping in). Each wakes the loop; it stops when every subscriber says it's done,
  and while the tab is hidden.
- `measure()` runs on load, when the pointer enters the subscriber's element and on resize, never
  inside `frame()`. `frame()` reads cached numbers and writes only CSS custom properties and
  transforms.
- All new M9a JS together stays under about 5 KB gzipped: 1.9 KB measured (pointer loop and
  background 1.28 KB, sliding indicator 0.65 KB).

### 8.8 Every interaction and its timing
| Interaction | In | Out |
|---|---|---|
| Spotlight follow | smoothing, 70 ms time constant | — |
| Spotlight show / hide | opacity, base, ease-out | base-out, ease-in-out |
| Breathing glow | 8 s loop, ease-in-out (scale 0.94-1.06, opacity 0.6-1) | — |
| Wash drift | 72 / 84 / 66 s loops, ease-in-out, transform | — |
| Nav indicator glide | base, ease-out (retargets) | — |
| Nav indicator appear / disappear | opacity, base, ease-out | base-out, ease-in-out |
| Active nav text → accent | base, ease-out, 60 ms delay | fast-out, ease-in-out |
| Link arrows | 2 px up-right, fast, ease-out | fast-out, ease-in-out |
| Link color → link-hover (nav, footer, ghost) | fast, ease-out | fast-out, ease-in-out |
| Resume sweep (M9) | slow, ease-out | slow-out, ease-in-out |
| Icon fill, FillLink (M9) | slow, ease-out | slow-out, ease-in-out |
| Email: end slides out, copy icon grows (M9) | fast, ease-out | fast-out, ease-in-out, after base-out (the trace un-draws past the end first) |
| Email: border trace (M9) | slow, ease-in-out (reaches the sliding end at ~186 ms, after the 150 ms slide; ease-out would overtake it) | slow-out, ease-in-out |
| Email: copied (fill, labels; check after slow) (M9) | slow, ease-out; check base | slow-out, ease-in-out |
| Press scale (M9) | fast, ease-out | fast-out |
| Section reveal (M9) | slow, ease-out (was 500 ms soft-out) | — |
| Hero avatar and status fade (M9) | slow, ease-out, stagger | — |
| Menu open / close (M9) | panel base, ease-out; links slow, ease-out, 40 ms apart | panel base-out, ease-in-out |
| Project card hover (M9; rebuilt in M9c) | token swap only: slow, ease-out | slow-out, ease-in-out |

### 8.9 Verification (M9a, 2026-10-02)
- Stress test, Chromium (Playwright MCP, Chrome), 1440 × 900 at 2x, CDP CPU throttling rate 4
  (a warmed hot loop measures 3.3x slower): a 4-pass cursor sweep, the whole page scrolled down and
  up with the wheel, every nav item clicked twice in quick succession. Frame times sampled with
  requestAnimationFrame (the display runs at 120 Hz). Pre-9a: p95 9.2 ms, max 16.3 ms, 0 frames
  over 20 ms, 0 long tasks. M9a, final build (two runs): p95 9.2 ms, max 17.4-17.6 ms, 0 frames
  over 20 ms, 0 long tasks. (A first run showed one 25 ms frame; it was Playwright warming up its selector
  engine inside the sampled window, and moved out of it.)
- Break tests: ten nav clicks within ~100 ms, resizing mid-glide (1440 → 1100 → 1300), crossing the
  768 breakpoint mid-glide, fast wheel scrolling, the tab hidden (simulated `visibilitychange`:
  Playwright's Chrome never hides a page), reduced motion, JavaScript off. Every time the pill
  ended exactly on the current link (0 px off) with no running animation, flag or will-change
  left; the background loops paused and resumed; reduced motion left no background animation, no
  spotlight, no arrow movement and instant colors; without JS there's no pill, no aria-current, no
  spotlight, and every section shows.
- Brightest real background point (glow at its peak, spotlight on it, all wash phases):
  `#1d221e`, under the `#25251f` budget. On it: GitHub green 5.03, subtle 5.67, teal 6.98, ember
  7.77, border-strong 3.54.
- Lighthouse mobile (13.5 via npx, local production build, 3 runs each): pre-9a 100/100/100/100,
  FCP 1.1 s, LCP 1.7 s, TBT 0, CLS 0; M9a the same. The HTML is 43.5 KB on the wire, 296 bytes
  under the size where Lighthouse's simulated slow 4G needs a third round trip (+150 ms FCP and
  LCP, Performance 99): watch it in later milestones.
- WebKit (Playwright 1.63 WebKit, headless and headed): same behavior and geometry as Chromium. It
  draws no backdrop blur at all, on main too, so the glass is checked in real Safari in M11.

### 8.10 Verification (M9b, 2026-10-02)
- Colors only: no motion, layout or copy changed. Every token rename is in tokens.css and its users;
  a search of src/, public/, scripts/, astro.config.mjs and dist/ finds no M9a or earlier palette
  hex, no old token name and no ember/teal/cream/yellow wording. The only hex outside tokens.css is
  in the five placeholder SVGs (project images, avatar), all in the new neutrals.
- Brightest real background point (glow at its peak, spotlight on it, six phases of every wash
  loop, content hidden, 3x3 averaged so single grain pixels don't count): `#1e202a` at 1440,
  `#1f2130` at 390, under the `#232535` budget. On it: subtle 5.03, GitHub green 4.95, border-strong
  3.54, accent 5.85, link-hover 8.63, LinkedIn 7.33, muted 6.73.
- Screenshots before and after (qa/m9b/before, qa/m9b/after; git-ignored): every section, the nav
  highlight and a hovered nav link, link hovers (card GitHub and Live demo, hero LinkedIn, Resume,
  email, footer), the scroll progress bar with the header glass, the mobile menu and the 404, at
  1440 and 390. The page's top edge (where Safari samples its tab bar tint): `#262630` glass line
  at rest, the cyan → violet bar once scrolled; theme-color `#0c0b12`.
- Lighthouse mobile (13.5 via npx, local production build, 3 runs each): before 100/100/100/100,
  FCP 1.1 s, LCP 1.7 s, TBT 0, CLS 0; after the same. HTML 43,504 → 43,553 bytes on the wire, about
  250 bytes under the slow-4G round-trip threshold.
