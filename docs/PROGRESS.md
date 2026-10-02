# Progress

## Milestones
- [x] 0-1 Research and design spec (docs/design-spec)
- [x] 2 Scaffold, tokens, first deploy (feat/scaffold)
- [x] 3 Nav and hero (feat/hero)
- [x] 4 Projects (feat/projects)
- [x] 5 Experience and education (feat/experience)
- [x] 5a Experience logos (feat/experience-logos)
- [x] 6 Tech stack grid (feat/tech-stack)
- [x] 7 GitHub activity (feat/github)
- [x] 8 Contact, footer, SEO (feat/contact-seo)
- [x] 9 Interactions and motion (feat/interactions)
- [x] 9a Color and motion system (feat/motion-system)
- [x] 9b Cool palette (feat/cool-palette)
- [ ] 10 GitHub data refresh (chore/github-refresh)
- [ ] 11 QA loop and launch (chore/qa)

## Decisions
(date - decision - why)
- 2026-10-01 - Reference captures use Chromium (Playwright MCP + Chrome), not WebKit - the MCP
  defaults to Chrome and the cached WebKit build didn't match; Safari is re-checked in M11.
- 2026-10-01 - (Superseded in M5, see below.) Section order: Header, Hero, Projects, Experience &
  Education, Tech stack, GitHub activity, Contact, Footer - site 1 puts Projects ~1.6 screens
  down; the checklist needs them one scroll away.
- 2026-10-01 - Dark only, site 3 palette - site 3 has no light theme; color follows site 3.
- 2026-10-01 - Two site 3 colors adjusted for AA: CTA text is #0e100f (not #ffffe3) on #18a0fb;
  meta text is #9a9a8b (not #454533) - the originals measure 2.77:1 and 1.96:1.
- 2026-10-01 - Fonts: Manrope + Inter (OFL), self-hosted woff2 committed to public/fonts - site 1's
  families; no font package needed.
- 2026-10-01 - Clash Display not used; wordmark set in Manrope 800 - ITF license is free but
  closed-source and not redistributable from a public repo.
- 2026-10-01 - Dropped site 3 effects: Lenis smooth scroll, magnetic buttons, social dock,
  fake cursors, infinite ping/pulse/marquee/border-beam, blur in reveals - performance,
  distraction or WCAG 2.2.2 (see DESIGN.md section 3).
- 2026-10-01 - No entrance animation on the hero h1/lead - opacity-0 text delays LCP.
- 2026-10-01 - (Columns superseded in M6, see below; still no hover.) Tech cards are static (no hover) and use 2 columns on phones - they aren't links;
  2 columns halves the scroll length.
- 2026-10-01 - GitHub data from the official GraphQL API at build time; github.json git-ignored,
  seed is a committed real snapshot - no third-party API, no client fetch, never fails the build.
- 2026-10-01 - Astro 7.3.5 + Tailwind 4.3 via `astro add tailwind` (@tailwindcss/vite) - Astro's
  official route for Tailwind 4; @astrojs/tailwind is the deprecated v3 integration.
  @astrojs/check + typescript added because `npx astro check` needs them.
- 2026-10-01 - Tokens are Tailwind 4 CSS-first (`@theme` in src/styles/tokens.css, no
  tailwind.config) with Tailwind's default colors, sizes, radii, shadows, easings, breakpoints and
  containers removed - only DESIGN.md values can be used. Text styles are `type-*` utilities
  (family + weight + size + line height in one class).
- 2026-10-01 - Type, section gap and card padding switch at 768; gutters switch at 640 - DESIGN.md
  tables say "<640 / >=768", so 640-767 uses the phone values for everything except gutters.
- 2026-10-01 - Added tokens DESIGN.md implies but didn't name: --radius-xs 2px (GitHub cells),
  --color-gh-0..4 (calendar levels), --container-measure 65ch.
- 2026-10-01 - Fonts: latin variable woff2 from Google Fonts (OFL texts in public/fonts/), only
  Manrope preloaded. Fallback faces are Arial with size-adjust/ascent/descent computed from the
  font tables (Manrope 400 vs Arial, Manrope 700 vs Arial Bold, Inter 400 vs Arial) - near-zero
  shift on swap.
- 2026-10-01 - Tailwind scans src/ only - docs/ and CLAUDE.md mention class names that would ship
  as unused CSS.
- 2026-10-01 - /styleguide reads tokens.css at build time (src/lib/tokens.ts) and computes
  contrast - no hex duplicated outside tokens.css. Ratios match DESIGN.md 2.2 exactly.
- 2026-10-01 - (Superseded in M4, see below.) Project images were a string path into
  public/placeholders/.
- 2026-10-01 - Experience dates are "YYYY-MM" strings - a Date would shift a month in US time zones.
- 2026-10-01 - Projects without a GitHub or demo link must have linkNote; the schema enforces it
  (hireability item 5).
- 2026-10-01 - Hero one-liner is option 1; status line placeholder "Open to Summer 2027
  internships"; 72 px placeholder avatar until a photo arrives - Aarush's picks for M3.
- 2026-10-01 - (Superseded in M8, see below.) Hero email is both an "Email" mailto button and an icon-only copy button
  (ui/CopyButton, reused in M8 Contact) - Aarush's pick; copy helps visitors without a mail app.
  If the Clipboard API fails it falls back to prompt() with the address.
- 2026-10-01 - An inline head script adds `js` to <html>; the `js:` Tailwind variant renders the
  Menu and Copy buttons only when JS runs - no dead controls without JS. M9 reveals can reuse it.
- 2026-10-01 - Mobile menu is a modal <dialog> (focus trap, Esc, inert page for free) with a small
  script for aria-expanded, focus return and closing at >=768; scroll lock is CSS
  (`html:has(#site-menu[open])`).
- 2026-10-01 - Below 360 px the header name shows as initials - name + Resume + Menu need 331 px
  and overflowed at 320. The only layout rule outside 640/768/1024.
- 2026-10-01 - Nav links are "/#id" and the name links to "/#top" - same-document on the home page,
  and they still work from a future 404 page.
- 2026-10-01 - Hero grid background is bounded by the 768 column with a radial mask - full-bleed
  needs 100vw, which risks horizontal scroll.
- 2026-10-01 - Focus ring color is set on links and buttons before focus - transition-colors also
  transitions outline-color, so the ring faded in from grey.
- 2026-10-01 - Social icons: GitHub from Simple Icons (CC0), LinkedIn from Devicon (MIT; Simple
  Icons no longer ships it); UI glyphs are drawn in-house. Inline SVG in ui/Icon, no package.
- 2026-10-01 - Below 640 px the hero's GitHub and LinkedIn icons sit on their own row, centered on
  the Resume + Email pair (not the screen) - Aarush's request. One grid with the first button
  group as `display: contents`, so there's no duplicate markup and the tab order stays Resume,
  Email, Copy, GitHub, LinkedIn; 640 px and up are pixel-identical to before.
- 2026-10-01 - M4: project images live in src/assets/projects/ and the schema uses image() -
  Astro checks the path, knows the size, and turns screenshots into webp at 360/720/1080 w with
  `sizes` matching the grid. SVG placeholders skip the srcset (they scale on their own).
- 2026-10-01 - M4: no featured or larger first project card - DESIGN.md 4.4 specifies four equal
  cards.
- 2026-10-01 - (Superseded in M5, see below.) M4: the first two project images load eagerly, the
  rest lazily - cards 1-2 are above the fold at 768 and 1440, and measured LCP is card 1's image
  at 390 and 1440.
- 2026-10-01 - M4: the card shows `role` as a small subtle line under the title - hireability
  item 4 asks for "my role"; DESIGN.md 4.4 updated.
- 2026-10-01 - M4: card links are ghost buttons with icons (GitHub mark, globe for the demo).
  Their accessible names start with the visible label: "GitHub repo for <title>", "Live demo of
  <title>" (WCAG 2.5.3). Button gained an `ariaLabel` prop for this.
- 2026-10-01 - M4: the card highlights on hover or on *keyboard* focus inside it
  (`:has(:focus-visible)`, not `:focus-within`) - a mouse click on a link would otherwise leave
  the card lit after returning from the new tab.
- 2026-10-01 - M4: the card doesn't clip its content; the image rounds its own top corners
  (radius-md minus the 1 px border) - at 390 the link focus ring sat exactly on the clip edge.
- 2026-10-01 - M4: the section ends with a centered "All repos on GitHub" outline button (site 1
  centers its "show all" button); URL in site.ts (`github.repos`).
- 2026-10-01 - M5: the experience eyebrow is "Background" - DESIGN.md's "So far" is site 1's exact
  wording, and we never copy reference text.
- 2026-10-01 - M5: no resume link in the experience header - Aarush's call: it's redundant with the
  sticky header and the hero. BRIEF and DESIGN.md hireability item 3 now list those two.
- 2026-10-01 - M5: `end` is required: "YYYY-MM" or "present" (any case), instead of omitting it
  for an ongoing role - explicit in the file. The schema also rejects an end before the start,
  `expected` with "present", and coursework on a role.
- 2026-10-01 - M5: dates are formatted at build time in src/lib/dates.ts with a fixed month list,
  not Intl - same output on any build machine. Same-year ranges shorten to "May - Aug 2026";
  education shows "Expected May 2028". The dash is aria-hidden with a visually hidden "to" (screen
  readers skip a bare en dash).
- 2026-10-01 - M5: roles are newest first (ongoing first, then latest end, then latest start).
- 2026-10-01 - M5: education is its own tile after the role timeline - Aarush's call. A surface
  card like a project card, but no hover (it isn't a link). With no roles there's no empty timeline;
  the tile follows the heading.
- 2026-10-01 - M5: the education tile has a thin 1 px border, blue on the left and orange on the
  right - Aarush's call. Orange is UVA's Rotunda Orange #e57200 (new token `uva-orange`). UVA's
  Jefferson Blue #232d4b measures 1.41:1 on our background and would vanish, so `uva-blue` is a
  light azure.
- 2026-10-01 - M5: `uva-blue` is #40b5ff, not the site blue #18a0fb - Aarush saw the blue line as
  thinner. Pixels were identical (measured at 1x/1.25x/1.8x/2x/2.2x/3x); it's perceptual (warm lines
  look heavier on dark, though both are OKLCH L ~.68, C .17). One step lighter (L .75, 8.43:1 on bg)
  matched the orange's weight in a side-by-side. (Superseded by the next entry.)
- 2026-10-01 - `uva-blue` is now UVA Cyan #009fdf (6.39:1 on bg), from UVA's secondary palette -
  Aarush asked for UVA's blue, slightly darker. UVA Blue proper (#232d4b) is still too dark at
  1.41:1; Cyan is UVA's own and its contrast sits next to the orange's 6.13.
- 2026-10-01 - M5: the border is two copies of one real 1 px border (pseudo-elements), each clipped
  to its side with clip-path, instead of a gradient border-box - same geometry for both colors in
  every engine, and the split can be offset per edge. Blue runs past the middle along the top,
  orange past it along the bottom (Aarush's call): first by 12 px, later widened to 10% of the tile's
  width (blue to 60%, orange from 40%) at Aarush's request - a percent keeps the step in proportion
  from 390 to 1440. The school name is bold, and coursework drops from `body` 16/24 to
  `small` 14/20 at weight 400 so the degree stands out - the next step down in the type scale.
- 2026-10-01 - M5: section order is Header, Hero, Experience & Education, Projects, Tech stack,
  GitHub activity, Contact, Footer - Aarush's call; it's also site 1's own order (Career before
  Projects). The header nav and the menu follow the page order. DESIGN.md 4.3 is now Experience and
  4.4 Projects; code comments and older decisions point at the new numbers.
- 2026-10-01 - M5: all project images load lazily - the section now starts below the first screen
  (top at 1174 px at 390x844, 1046 px at 768x1024 and 1440x900). LCP is the hero one-liner. CLS is 0
  at 768/1440 and 0.00006 at 390: Inter swapping in moves "City, ST" sideways now that the experience
  text is on the first screen. Too small to act on; Inter stays un-preloaded.
- 2026-10-01 - M5: entries carry tech tags (M5 brief; hireability item 6). The chips moved to
  ui/TagList, shared with project cards (same markup).
- 2026-10-01 - M5: below 640 the dates sit under the org line, not straight under the title - one
  source order (title, org, dates) for eyes and screen readers; a CSS grid moves the dates onto the
  title row from 640.
- 2026-10-01 - M5: the dashed rule is drawn per gap, node center to node center, ending under the
  nodes - no dash seams between entries and no rule past the first or last node.
- 2026-10-01 - M5: no hover on experience entries - they aren't links (same reason as the tech
  cards). The location never breaks inside itself ("Charlottesville, VA" wrapped at 320).
- 2026-10-01 - M5a: sharp is a direct dependency (^0.35.5, the copy Astro already installed) -
  Aarush's OK; it was only an optional dependency of Astro, and the logo code imports it.
- 2026-10-01 - M5a: logo fields are flat (logo, logoFit, logoZoom, logoOffsetX/Y, logoBackground)
  for the Pages CMS form, and an empty value ('' or null) means "not set", so a cleared form field
  falls back to the default instead of failing the build.
- 2026-10-01 - M5a: one model for both fit modes: zoom + offset applied to the image as uploaded
  (zoom 100 = the longer side matches the circle's diameter; offsets are a percent of the
  diameter). Auto computes those numbers, so /preview/logos shows auto's result in manual terms.
- 2026-10-01 - M5a: auto fit reads the edge pixels: transparent -> trim; one solid color -> trim and
  extend that color to fill the circle; busy (photo, gradient) -> cover. The content is centered on
  its bounding box and its farthest pixel sits 10% of the diameter inside the circle, so round
  marks fill it and square marks fit by their diagonal. 10% held up in QA on both placeholders.
- 2026-10-01 - M5a: logos go through a custom image service (src/lib/logo-image-service.ts) that
  wraps Astro's sharp service and only handles transforms carrying a `logo` param - so they stay in
  astro:assets (hashing, caching, 1x/2x/3x srcset, the dev /_image endpoint) with no generated files
  in the repo. Output is lossless webp: 32/64/96 px files are 0.4-3.2 KB.
- 2026-10-01 - M5a: the analysis reads the source through ImageMetadata's hidden `fsPath`, the same
  property Astro's own getImage() uses; src/lib/logo.ts throws a named build error if it disappears.
  Builds analyze each file once; the dev server re-analyzes per render, so a replaced file shows up
  without a restart.
- 2026-10-01 - M5a: SVG logos are rejected by the schema ("export a PNG") - in Astro 7's build an
  SVG import becomes a component with no file path, so there is nothing to read and fit.
- 2026-10-01 - M5a: logos are allowed on education too (Aarush's call): left of the degree in the
  tile, centered on its first line. Without a logo the tile is unchanged.
- 2026-10-01 - M5a: when any role has a logo, the timeline axis moves to the circle's center and the
  text indent becomes logo size + 12 px (Aarush's call), so circles never hang outside the column;
  dots on logo-less roles center on the same axis. With no logos, nothing moves.
- 2026-10-01 - M5a: --logo-size is 32 px <768, 36 px from 768 (where the h3 grows to 20 px), and
  the circle's top lines up with the top of the title's capitals instead of centering on the line -
  Aarush's call after the first preview (28/32 centered read too small). New --type-h3-cap-top:
  Manrope's cap height 0.72em with ascent 1.066 / descent 0.3 puts the caps 0.337em above the line's
  middle (7.3 px at 20 px, 7.9 px at 18 px; Chrome draws them at 7 and 8, same pixel row at 1x).
  From 768 the circle runs from the title's cap top to the org line's baseline. Dots stay centered on
  their title line; the rule runs from each marker's own center to the next one's. Images are made
  for 36 px; 32 px circles reuse them.
- 2026-10-01 - M5a: plates are tokens: white = new --color-logo-light (#ffffff), dark =
  --color-surface. "none" shows --logo-backdrop, which the timeline sets to --color-bg so the rule's
  end stays hidden under the circle. A 1 px --color-border ring sits over the image, so white logos
  keep an edge on light backgrounds.
- 2026-10-01 - M5a: no hover on logos - DESIGN.md gives the timeline nodes none (entries aren't
  links), and a hover would signal a link. Nothing animates, so reduced motion has nothing to stop.
- 2026-10-01 - M5a: /preview/logos is injected by an inline integration in astro.config.mjs unless
  VERCEL_ENV is "production": it exists in dev, local builds and Vercel previews, never in
  production (checked with `VERCEL_ENV=production npm run build`: 2 pages, no dist/preview). noindex.
- 2026-10-01 - (Superseded later in M6, see below.) M6: simple-icons is a dependency (^16.33.0, CC0) - Aarush's OK. It's only read at
  build time (src/lib/tech.ts inlines each path), so nothing ships to the browser; adding a tech is
  one line with a slug. Java isn't in Simple Icons (removed at Oracle's request), so its Devicon
  2.17.0 path (MIT) is vendored in src/lib/tech.ts as "devicon:java". No Devicon package.
- 2026-10-01 - M6: the tech list is a placeholder set (Aarush's pick): the placeholder project and
  role tags, plus Astro and Tailwind CSS (this site's source) and Git (the GitHub section), 3 per
  group so each group fills one row at 1440.
- 2026-10-01 - (Superseded later in M6, see below.) M6: logo colors are data, not tokens: the brand hex from the icon set, passed as an
  inline `--logo` variable; the tile is `--logo` at 20%. The build holds each logo to 3:1 on its tile
  (decorative, so WCAG doesn't require it, but it should read), mixing a short brand color toward
  `--color-text`. Python and PostgreSQL move 5% lighter; numbers in DESIGN.md 2.2.
- 2026-10-01 - (Superseded later in M6, see below.) M6: new `type-tech` text style (Manrope 600, 14/20 below 640, 18/28 from 640) - site
  2's card name had no token and the compact card switches at 640. /styleguide lists it, and its
  size line now shows switches at 640.
- 2026-10-01 - (Superseded later in M6, see below.) M6: columns follow DESIGN.md 4.5 (3 from 1024, 2 at 640-1023, 2 compact below 640),
  not site 2's raw 4/2/1 - DESIGN.md had already adapted those for our 720 px column and halved the
  phone scroll. Grid gap 16 px at every width (site 2 measured).
- 2026-10-01 - (Superseded later in M6, see below.) M6: one column below 360 px (the header's cutoff) - at 320 a compact card leaves 66 px
  for text and "PostgreSQL" overflowed. At 360-383 some descriptors wrap to two lines (cards 70 px,
  90 px at exactly 360 when "Tailwind CSS" wraps); nothing overflows.
- 2026-10-01 - M6: no hover or focus state on tech cards, despite the milestone's "base hover and
  focus states" rule - DESIGN.md 4.5 and the M1 decision: they aren't links, and nothing in the
  section is focusable. Nothing animates, so reduced motion has nothing to stop.
- 2026-10-01 - (Superseded later in M6, see below.) M6: group headings are `h3` (`small`, muted) and label their lists; card names and
  descriptors are plain text, not headings. The build fails on an unknown icon slug or a descriptor
  outside 2-4 words.
- 2026-10-01 - M6 (after the first preview, Aarush's call): the tech stack is compact chips, not site
  2's cards. Groups are Languages / Frameworks / Tools; each chip is a full-color logo and the name,
  no descriptor; chips wrap; groups sit 16 px apart (heading to chips 8) so the section reads as one
  block. The section is 350 px tall at 1440 (the cards took ~650). Placeholder set regrouped: React,
  Astro, Tailwind CSS, FastAPI, Spring Boot and PyTorch under Frameworks; PostgreSQL, Git and Docker
  under Tools.
- 2026-10-01 - M6: logos are Devicon 2.17.0 "original" SVGs vendored in src/assets/tech/ with the MIT
  license, not a package - Simple Icons only ships one-color paths, and the vendored files are
  1-9 KB each. simple-icons is uninstalled. Adding a tech = drop Devicon's SVG in that folder and
  add a line to src/data/tech.ts (the build error names the download URL). Spring Boot uses the
  Spring leaf (Devicon has no Spring Boot logo).
- 2026-10-01 - M6: logos are inlined with their gradient ids prefixed per logo - Python and Astro both
  use id="a", and inline SVGs share one document. SVGs with script, style or foreignObject fail the
  build.
- 2026-10-01 - M6: a logo too dark for the chip sits on a white plate (--color-logo-light). The build
  renders each logo with sharp and plates it when more than half its pixels are under 1.5:1 on
  `surface` - visible Devicon logos measure 0-11%, dark ones 83-100% (Astro, Next.js, Prisma,
  Three.js). Only Astro is plated today. Buffer isn't typed here (no @types/node), so sharp gets a
  Uint8Array.
- 2026-10-01 - M6: group headings stay `h3` labelling their lists, now `small` subtle so the muted chip
  names read first. A missing logo file fails the build.
- 2026-10-01 - M6: the type-tech style is gone (chips use `small`), so tokens.css and /styleguide are
  unchanged from main.
- 2026-10-01 - M7: scripts/fetch-github.mjs uses Node's own fetch and process.loadEnvFile, no
  packages. A real environment variable wins over .env, so `GITHUB_TOKEN= npm run build` forces the
  fallback. 15 s timeout; the file is written to a .tmp and renamed, so a crash can't leave half a
  file. Validation (52-54 consecutive-day weeks starting Sunday, levels 0-4, the login) runs on fresh
  data, on the last github.json and on the seed; a corrupt github.json is replaced by the seed.
- 2026-10-01 - M7: the seed is a real snapshot from 2026-10-01: 193 contributions, the same number
  github.com/users/Aarush-Pen/contributions shows publicly. It was fetched with the gh CLI's session
  token (there was no .env yet), passed to one command and never printed or saved.
- 2026-10-01 - M7: pinned repos are fetched (name, description, url, stars, language - the M7 brief)
  but not rendered - DESIGN.md 6 measured that site 1 shows none, and the profile has 0 pinned today.
- 2026-10-01 - M7: tooltips show on hover AND keyboard focus (the M7 brief), replacing DESIGN.md's
  native `title` with no focusable cells. The calendar is an ARIA grid with one Tab stop (roving
  tabindex, the APG grid pattern): arrows move by day and week, Home/End to the ends, Esc hides the
  tooltip (WCAG 1.4.13) - 369 separate Tab stops would trap keyboard users. Click and tap focus a day
  too, so touch gets tooltips. No `title`: it would double the tooltip.
- 2026-10-01 - M7: grid rows are weeks ("Week of March 1, 2026") and cells are days, matching the
  visual columns. DOM order is date order, so the script steps +/-1 and +/-7. Without row names Chrome
  named each row with all seven days' text.
- 2026-10-01 - M7: each day's text ("3 contributions on March 4, 2026") is its aria-label, and the
  tooltip is that label drawn by ::after only while hovered or focused (`content: attr(aria-label) /
  ""`, so it isn't read twice). One element per day (369, not 738) and no hidden boxes at rest. The
  tooltip slides by the column's place in the view (--p), so it never leaves the calendar at any
  width. It appears instantly; a fade is M9's call.
- 2026-10-01 - M7: the latest 22 weeks below 368 px - 26 weeks (335 px) need a 367 px viewport and
  360 px phones would scroll sideways. A second rule outside 640/768/1024, after the header's <360.
- 2026-10-01 - M7: "right-aligned (most recent)" in DESIGN.md 4.6 is read as "crop the oldest weeks";
  the calendar itself stays left-aligned with the heading (right-aligning it left a 23 px indent at
  390 that read as a bug). The footer row is as wide as the calendar, so the legend ends on its edge.
- 2026-10-01 - M7: month labels go on the first column whose Sunday is in the month, plus one on the
  first column of a cropped view (Apr at 390, May at 360); a label needs 3 columns before the next one
  and none goes on the last column, so labels never collide or stick out.
- 2026-10-01 - M7: the screen-reader summary adds ", most active in <Month YYYY>" to the visible total
  (DESIGN.md 6). The grid is described by it.
- 2026-10-01 - M7: day cells stay 10 px (DESIGN.md), under the 24 px target size of WCAG 2.5.8 - the
  calendar's form is the information (2.5.8's "essential" exception), and the total and busiest month
  are given as text.
- 2026-10-01 - M7: GitHub data for a login other than site.github.username fails the build with a
  fix-it message - a config error, not an outage, and showing someone else's calendar would be worse.
- 2026-10-01 - (Pill animation and fallback superseded in M9, see below.) M8: one shared copy-email pill (ui/EmailButton) in the hero and Contact, replacing the
  hero's Email (mailto) button and icon-only copy button - BRIEF #5, Aarush's call. Envelope +
  address; hover or keyboard focus reveals a copy icon; a click copies, shows "Copied!" with a check
  for 2 s and announces "Email address copied" (aria-live). The pill keeps the address's width while
  "Copied!" shows. ui/CopyButton is gone.
- 2026-10-01 - (Superseded in M9: no mailto anywhere, see below.) M8: mailto is only the fallback - without JS the pill is a mailto link with the same
  look; if the Clipboard API fails the click opens the mail app (the M8 brief's "mailto fallback").
  This replaces M3's prompt() fallback.
- 2026-10-01 - (Growth superseded in M9: the pill's box is always its grown size.) M8: the hero row is Resume, GitHub, LinkedIn, email pill - the pill grows 24 px on
  hover, so it goes last where growing pushes nothing; DOM order = visual order at every width. Below
  640: Resume fills row 1 next to the two icon links, the pill fills row 2. 640-767: the pill gets its
  own row (otherwise hovering it at ~680-700 px would wrap the row under the pointer). >=768: one row.
- 2026-10-01 - (Superseded in M9: SocialLinks with icons and ResumeButton, see below.) M8: Contact links (LinkedIn, GitHub, Resume) are text + arrow ghost buttons with no
  leading icon - with icons the row (plus the grown pill) wouldn't fit at 640. Below 640 they share a
  row in equal thirds under the full-width pill. Checked at 640/700/767/768: hovering never changes
  the row count, no horizontal scroll.
- 2026-10-01 - M8: Contact line "Hiring an intern, or building something interesting? Email is the
  fastest way to reach me." (site.contact) - my wording, marked TODO for Aarush. `text-wrap: pretty`
  so it never ends on one word.
- 2026-10-01 - M8: footer is "© <build year> Aarush Penmetsa · Built with Astro", a credits line for
  the three reference sites (Aarush: yes) and the "Aarush" wordmark (Aarush: keep). No source link:
  the repo is private. The year is the build year; M10's daily rebuild keeps it current.
- 2026-10-01 - M8: the wordmark is cut at 0.66em (top two thirds of the letters) and drawn as a
  ::before from a data attribute - Lighthouse's contrast audit flagged the aria-hidden text (1.19:1,
  decorative, WCAG-exempt) and cost 3 accessibility points. Same pixels, no text node.
- 2026-10-01 - M8: the body is a full-height flex column with a growing main, so a short page (404)
  still ends with the wordmark on the bottom edge. Home page height unchanged (6888 px at 1440).
- 2026-10-01 - M8: `site` is https://www.aarushpenmetsa.com - Aarush's custom domain, already on
  the Vercel project; the apex 308-redirects to www, so www is canonical.
- 2026-10-01 - M8: @astrojs/sitemap ^3.7.4 (official integration, named in the M8 brief). /styleguide
  and /preview/ are filtered out; the 404 is left out by the integration. The sitemap lists only /.
- 2026-10-01 - M8: robots.txt allows everything - noindex pages must stay crawlable or crawlers never
  see the noindex. It's an endpoint, so the sitemap URL follows `site`.
- 2026-10-01 - M8: noindex pages (404, /styleguide, /preview/) drop the canonical and og:url.
- 2026-10-01 - M8: Person JSON-LD on the home page only: name, job title, URL, GitHub + LinkedIn as
  sameAs. No image until the real photo arrives.
- 2026-10-01 - M8: favicons are an "AP" monogram drawn as paths (not set in a font, so no font
  files at build time), cream on the bg tile over the scroll-progress gradient bar. src/lib/favicon.ts
  builds them from tokens.css and endpoints emit favicon.svg, favicon.ico (16/32/48 PNG entries, packed
  by hand) and apple-touch-icon.png (180, full-bleed) with sharp - no hex outside tokens.css, no
  binaries in the repo. Astro's default favicon files are deleted.
- 2026-10-01 - M8: the OG image is a committed PNG (public/og.png, 75 KB), a screenshot of
  /preview/og - rendering Manrope/Inter text with sharp would need system fonts on the build machine.
  /preview/og is injected like /preview/logos (never in production). Regenerate it when the status,
  one-liner or photo changes (steps in src/previews/og.astro).
- 2026-10-01 - M8: the hero's grid moved into a shared `grid-backdrop` utility (global.css), reused by
  the 404 page. Same CSS.
- 2026-10-01 - M8: Lighthouse mobile on the local build: home accessibility, best practices and SEO
  all 100. 404 (as /404.html): accessibility and best practices 100, SEO 63 - only "blocked from
  indexing", which is the intended noindex.
- 2026-10-01 - (Done in M9.) Deferred to M9: project card lift (`translateY(-2px)`) and link arrow nudge (4 px).
- 2026-10-01 - (Done in M9; the primary sweep became the Resume sweep and the crossfade became
  slides.) Deferred to M9: active-section nav highlight, header shadow after scroll, menu
  open/close animation, primary-button sweep and :active scale, status/avatar fade-in, copy-email
  pill grow (width) and its label/icon crossfade (M8 swaps them instantly).
- 2026-10-01 - M9: every interaction uses DESIGN.md 2.8's tokens (site 3 measured, shortened); the
  full list with durations and easings is DESIGN.md 3.3. Movement is transform/translate/scale and
  fades are opacity; the other animated properties are color (links), clip-path (email envelope,
  social icons) and stroke-dashoffset (email trace and check), per the M9 brief. No animation
  library, no new package.
- 2026-10-01 - M9: ui/EmailButton is now ui/CopyEmailButton, used in the hero, Contact and the
  mobile menu (its mailto link is gone, Aarush's OK). No mailto anywhere: without JS the pill is
  the address as selectable text; if the Clipboard API fails, "Press Ctrl/Cmd+C" slides in with the
  address selected, and copying it that way plays "Copied!".
- 2026-10-01 - M9: the email pill's box is always its grown size (287 px) and only its drawn outline
  grows (a two-piece outline, the right end translated) - nothing around it can move, and the width
  stays fixed through the copy animation. On touch/coarse pointers it starts grown with the copy
  icon out.
- 2026-10-01 - M9: the border trace is an SVG rounded rect with pathLength 1 - its path starts at the
  top left and runs clockwise, exactly the requested order. The 500 ms trace reaches the sliding end
  at ~147 ms, just after the 150 ms slide lands; on leave the end waits 200 ms for the stroke to
  un-draw past it. Square caps hide the 1 px seam where the stroke closes.
- 2026-10-01 - M9: the copy hold is 1.5 s after the 0.5 s in-animation (the brief's "about 1.5 s");
  M8 held 2 s. The hold reads --dur-slow/--dur-base from CSS, so reduced motion reverts at 1.5 s.
- 2026-10-01 - M9: one ResumeButton for every Resume link (Aarush's call): filled in the hero,
  outline in the header and Contact. The accent sweep replaces DESIGN.md's blue rise on the
  primary button (the brief asked for accent, left to right). Outline pills duplicate the label in
  the fill layer (aria-hidden), revealed by a counter-translated window, because light text on
  violet is 3.18:1; frozen frames measure 5.91 on the fill and 18.79 off it.
- 2026-10-01 - M9: --color-github #2da44e and --color-linkedin #0a66c2 both clear 3:1 on bg and
  surface, so the lighter variants aren't used. GitHub labels (including "View profile") turn
  green (5.94:1); the LinkedIn label can't (3.36:1), so it gets a LinkedIn-blue underline growing
  from the left - the brief's rule for the View activity link, applied to both networks.
- 2026-10-01 - (Superseded after the first M9 preview, see below.) M9: SocialLink covers profile links only (hero, Contact, footer, Activity). Project
  card "GitHub" links and "All repos on GitHub" keep ui/Button: they point at repos and weren't in
  the brief's list.
- 2026-10-01 - (Superseded later in M9, see below.) M9: the footer opens with the hero's controls (Aarush's call): ResumeButton, icon-only
  SocialLinks (44 px, not smaller: hireability #9) and the copy pill. It repeats Contact's four
  controls a short scroll apart.
- 2026-10-01 - M9: Contact's links wrap under the pill at 640-767 - with the fixed-width pill, icons
  and an outline Resume the row is 660 px, over the 592 px column at 640.
- 2026-10-01 - M9: scroll reveal starts when a section's top passes 85% of the screen (rootMargin),
  not DESIGN.md's 0.15 threshold - 15% of the 2000 px projects section at 390 is 300 px of blank
  screen. The script hides only sections below the screen at run time (never a /#link target or
  earlier), so there's no flash and nothing hidden without JS.
- 2026-10-01 - M9: active nav = the section crossing a band a third down the screen; at the very
  bottom the last section; a followed nav link stays current until the visitor scrolls (at 768
  Activity and Contact land on the same scroll position).
- 2026-10-01 - M9: the press scale is 150 ms (--dur-fast), not DESIGN.md's 100 ms - no 100 ms token,
  and the difference doesn't read.
- 2026-10-01 - M9: scroll timelines are written as longhands - the build's minifier folded
  animation-timeline into the `animation` shorthand and Chrome dropped the whole declaration.
- 2026-10-01 - M9: build.inlineStylesheets is 'always' - M9's shared component styles became a third
  render-blocking CSS file and Lighthouse mobile Performance fell from 100 to 99 (FCP 1.35 -> 1.50
  s). Inlined: Performance 100, FCP 1.1 s; the home page is 235 KB raw, 40 KB gzipped.
- 2026-10-01 - M9: Lighthouse mobile (local production build, 3 runs each, lighthouse 13.5 via npx,
  not a dependency - Aarush's OK): before 100/100/100/100, LCP 1.7 s, TBT 0, CLS 0; after
  100/100/100/100, LCP 1.7 s, TBT 0, CLS 0, FCP 1.4 -> 1.1 s.
- 2026-10-01 - M9, after the first preview (Aarush's asks): the icon fill moved into ui/FillLink (any
  icon and color; SocialLink is its GitHub/LinkedIn preset). Project-card GitHub links fill green,
  Live demo links fill the globe and label link blue (--color-link-hover, 5.67:1 on the hovered
  card), and "All repos on GitHub" turns green (outline variant) - the GitHub links in Projects now
  match every other GitHub link.
- 2026-10-01 - M9, after the first preview: the card hover is smoother - 300 ms soft-out instead of
  200 ms standard, plus a 4 px strip under the card so the 2 px lift can't flicker hover on and off
  at its bottom edge. The title grows 4% from its left edge; its color runs through it letter by
  letter (a new effect on the site: 200 ms per letter, spread over 300 ms, draining back from the
  end); the lighter fill spreads as a circle from the pointer's entry point (clip-path, 500 ms in,
  300 ms out) instead of fading. Split letters are aria-hidden with a visually hidden plain title,
  so screen readers and copy are unchanged; rest renders match the unsplit title. Lighthouse mobile
  still 100/100/100/100.
- 2026-10-01 - M9: the footer link row is gone again (Aarush's call): Contact ("Let's talk") is
  always the last section, right above the footer, so the row only repeated it. The footer is M8's
  again, and the tab order matches main. FillLink/SocialLink lost the icon-only option that only
  the row used.
- 2026-10-01 - M9: fixed favicon.ts return types (Uint8Array<ArrayBuffer>) - `astro check` failed on
  main under TypeScript 6 (2 errors in the favicon endpoints).
- 2026-10-02 - M9a: one color and motion system, spec in DESIGN.md section 8 (it wins over 2.1, 2.8
  and 3.3's timings). Aarush OK'd the audit and all 11 recommended decisions before any code.
- 2026-10-02 - M9a: violet is gone. Ember `#f0a35e` is the accent, teal `#6fb7b0` the second accent,
  both exactly as briefed: they already pass (9.19 / 8.25 on bg, 7.68 / 6.89 on surface-hover; dark
  text on ember 9.19). Gradients run teal to ember (progress bar, favicon bar, OG rule; public/og.png
  regenerated). Only token values changed for the accent; components kept their token names.
- 2026-10-02 - M9a: `--color-link-hover` is an alias of teal; tokens.ts resolves `var(--color-x)`
  aliases so /styleguide still computes contrast. `--color-cta` (404 primary now fills ember),
  `--color-highlight-cyan` and the UVA border colors are removed; the education border keeps its
  offset split, teal left, ember right (recommended over a smooth gradient; Aarush OK'd). The GitHub calendar
  is a teal ramp (1.70 / 2.69 / 4.42 / 7.61 on surface).
- 2026-10-02 - M9a: LinkedIn is its dark-mode blue `#70b5f9` (8.79 on bg) and its label now turns
  blue like GitHub's turns green - `#0a66c2` falls to 3.10 over one 5% wash and 2.81 with the glow.
  FillLink's underline variant had no users left and is gone.
- 2026-10-02 - M9a: `--color-border-strong` is `#777764` (was `#6b6b5a`): outline-control edges fell
  to 2.95 at the brightest wash point; now 4.19 on bg, 3.54 at the measured brightest point.
- 2026-10-02 - M9a: motion tokens fast 150 / base 240 / slow 420 ms with literal -out partners
  (195 / 312 / 546, so scripts can read them), `--ease-out` cubic-bezier(0.16, 1, 0.3, 1) and
  `--ease-in-out` cubic-bezier(0.65, 0, 0.35, 1) (my pick; the brief named it without a value).
  `--dur-reveal`, `--ease-standard` and `--ease-out-soft` are retired; every M9 effect moved over.
- 2026-10-02 - M9a: links and buttons share a `ui-transition` utility and an `interact:` variant (fine-
  pointer hover or keyboard focus) in global.css, replacing six copies of the color transition and
  four of the press. Keyboard focus now plays the same color change as hover on nav, footer and
  ghost links. Header and menu section links share a `section-link` utility: Tailwind emits custom
  variants after `aria-*`, so with classes the current menu item turned teal on hover.
- 2026-10-02 - M9a: the email pill's border trace runs on ease-in-out (ease-out would overtake the
  sliding end): it reaches the end at ~186 ms, after the 150 ms slide; on leave the end waits
  base-out (312 ms) and starts once the stroke has un-drawn past it (~310 ms). Measured frame by
  frame.
- 2026-10-02 - M9a: the background is src/components/Background (in Base, so the 404 has it);
  `<body>` is relative + isolated so z-index -1 layers paint above its color. Washes and the glow
  live in one clipped document layer (no horizontal scroll), radial gradients only. The projects
  wash is highlight-yellow until M9b's project accents.
- 2026-10-02 - M9a: the spotlight reveals the grid page-wide (recommended over hero-only; Aarush OK'd), lined up with the
  hero grid by reading `.grid-backdrop::before`'s position, and moves by transform only (a window
  plus a counter-shifted grid, snapped to device pixels) instead of animating mask-position, so it
  never repaints. Hero grid lines are border-strong at 33% (`--grid-line`), the same color on bg,
  tinted over a wash.
- 2026-10-02 - M9a: the background loops (8 s breath, 66-84 s drifts) are infinite, against M1's
  WCAG 2.2.2 reasoning; recommended and OK'd as decoration: at most 5%, still under reduced motion,
  paused while the tab is hidden or the menu is open. A pause toggle remains an option.
- 2026-10-02 - M9a: glass on the header only (blur 20 + saturate 170%, 62% tint, highlight, grain,
  92% fallback): 1 backdrop-filter on the page. The menu panel stays opaque (full-screen blur over
  moving washes is the costliest case on phones). Faux frost on the education tile, tech chips and
  hero status pill; project cards get it in M9b.
- 2026-10-02 - M9a: ui/SlidingIndicator is an opaque ember pill (recommended over an underline; Aarush OK'd) in
  three pieces, driven only by aria-current / aria-pressed / aria-selected through a
  MutationObserver, so M9b's filter chips can reuse it. No will-change: a flag that set it stuck
  after interrupted glides in the break tests.
- 2026-10-02 - M9a: every link arrow moves 2 px up-right with its own link (one `[data-arrow]` rule);
  the project card's 4 px sideways nudge on card hover is gone (recommended, Aarush OK'd; the only non-color
  change to the cards).
- 2026-10-02 - M9a: `@source not inline('filter backdrop-filter blur transform resize')` in
  global.css - Tailwind made unused utilities from those words in comments and style blocks. The
  458 bytes it saves keep the HTML (43.5 KB on the wire) inside two round trips in Lighthouse's
  slow-4G simulation; at 43.9 KB FCP and LCP each rose 150 ms and Performance read 99.
- 2026-10-02 - M9a QA tooling: Lighthouse via npx as in M9; Playwright 1.63 installed in the session
  scratchpad (not a project dependency; OK'd with the plan) for WebKit. Playwright's screenshot fires a
  pointerout with no related target, so captures swallow it in a test-only init script; its Chrome
  never hides a tab, so the hidden-tab test fakes `document.hidden`.
- 2026-10-02 - M9b: cool palette, colors only (motion, layout and copy unchanged). Aarush OK'd the
  side-by-side preview (qa/palette-preview.html, not committed) and its decisions, and asked that
  the title bar not stay ember. Spec and contrast table in DESIGN.md 8.1.
- 2026-10-02 - M9b: neutrals bg #0c0b12, surface-1 #14131c, surface-2 #1b1a26, border #2a2838,
  border-strong #77748c, text #eceaf6, muted #a9a6bd, subtle #918ea7. The brief's "muted #A9A6BD"
  is text-muted (leads drop from 12.51 to 8.28:1); subtle sits below it so the site keeps three text
  levels. on-cta is now an alias of bg.
- 2026-10-02 - M9b: accent violet #a78bfa, accent-2 ice cyan #7dd3e8 (decoration only: gradients,
  glow, a wash, the education border's start; never a link color or fill). Link hover is lavender
  #c4b5fd (was teal), so the cyan never meets the new Live demo sky blue #60a5fa (--color-demo).
- 2026-10-02 - M9b: color-named tokens are gone so a palette change touches only tokens.css:
  surface -> surface-1, surface-hover -> surface-2, highlight-yellow -> highlight (an alias of the
  accent; M9c's project colors plug in here), --wash-teal/--wash-ember -> --wash-top/--wash-bottom
  with their own peaks. highlight-pink (unused) is removed. Comments name roles, not hues.
- 2026-10-02 - M9b: GitHub levels are a violet ramp over bg (1.18 / 1.74 / 2.82 / 4.58 / 7.20); the
  sliding pill ring moves from 55% to 60% accent (3.25:1; 55% would be 2.89).
- 2026-10-02 - M9b: washes violet top left 7%, ice cyan lower right 6%, periwinkle (OKLab mix of the
  two, no new hex) behind projects 5%, glow 5% cyan into violet; timings unchanged. Worst-case budget
  #232535; measured brightest point #1f2130 (subtle 5.03, GitHub green 4.95, border-strong 3.54).
- 2026-10-02 - M9b: GitHub green, LinkedIn's dark-mode blue and the status green stay (all pass on the
  new bg and its brightest point, so no lighter variants). --color-live doesn't exist yet (M10a).
- 2026-10-02 - M9b: scrollbar-color (border-strong on bg) and caret-color (accent) on <html>; with
  macOS overlay scrollbars the page width doesn't change (1440 -> 1440) and the thumb still fades.
- 2026-10-02 - M9b, title bar: nothing at the top of the window is ember. theme-color is #0c0b12,
  the top edge Safari samples is the cool glass line at rest and the cyan -> violet bar when
  scrolled, and the favicon bar is cyan -> violet. Icon links carry ?v=<hash of the icon> (from
  favicon.ts), so Safari's long-lived favicon cache refetches whenever the palette changes. Real
  Safari's toolbar couldn't be photographed from the session (screen capture isn't permitted), so
  confirm it on the Vercel preview.
- 2026-10-02 - M9b: placeholder SVGs (project images, avatar) recolored to the new neutrals;
  public/og.png regenerated from /preview/og. The placeholder org logos (src/assets/logos) keep their
  teal / navy / orange: they stand in for other organizations' brand colors, like the Devicon logos.
- 2026-10-02 - M9b: the plans DESIGN.md had filed under the old M9b (project accent colors, frost on
  project cards, card tilt, magnetic links, filter chips) now point at M9c.
- 2026-10-02 - M9b: Lighthouse mobile (13.5 via npx, 3 runs each) before and after 100/100/100/100,
  FCP 1.1 s, LCP 1.7 s, TBT 0, CLS 0. HTML 43,504 -> 43,553 bytes on the wire (about 250 bytes of
  headroom before the slow-4G round trip). Screenshots in qa/m9b/before and qa/m9b/after.

## Open questions for Aarush
- Safari (M11): check the outline Resume sweep's rounded clipping, the email trace, the menu's
  close fade (allow-discrete) and the scroll timelines (hidden where unsupported). M9a adds the
  header glass: Playwright's WebKit draws no backdrop blur (on main either), so only real Safari
  can confirm it.
- M9c: light project screenshots under the 62% glass header would put muted nav text at 2.34:1 over
  pure white (M9b's darker muted; it was 3.50). If the real screenshots are light, raise
  --glass-tint to 80% (4.62). The HTML has about 250 bytes of headroom before Lighthouse's simulated
  slow 4G adds a round trip (DESIGN.md 8.10).
- Safari: on the Vercel preview, confirm the title/tab bar isn't ember (theme-color and the page's
  top edge are cool; the favicon URL changed, so a cached ember icon is refetched).
- Background loops: keep them as they are, or add a small pause toggle (WCAG 2.2.2 belt and braces)?
- GITHUB_TOKEN: there was no .env in the repo, and the Vercel project has no environment variables,
  so preview and production builds show the 2026-10-01 seed. Create a classic token with no scopes
  (or fine-grained, public read-only), put it in .env, and add it in Vercel for Production and
  Preview.
- Pinned repos: your profile has 0. Hireability item 8 wants them to match the projects on the page:
  pin those repos once the projects are real. Want them listed under the calendar too (data is
  already fetched)?
- Degree and major for the Education entry (BRIEF says FILL IN; it shows "Degree and major (TODO)").
- Relevant coursework: 3-5 real courses, or drop the line (placeholder "Course One, Two, Three").
- Status line: confirm the final wording (placeholder "Open to Summer 2027 internships").
- Experience entries, or keep 2 placeholders?
- Tech stack: your real list per group, Languages / Frameworks / Tools (a placeholder set is in
  src/data/tech.ts).
- Hero avatar: send a photo (the placeholder SVG shows for now).
- Dark only for v1, or do you want a light theme later?
- Contact line: keep "Hiring an intern, or building something interesting? Email is the fastest way
  to reach me." or send your own (src/data/site.ts `contact`).
- OG image: regenerate public/og.png once the status line is final (and with the photo, if you want
  it on the card).
- Real org logos for the roles (and UVA, if you want one in the tile)?
- Pages CMS (M10b): commit to a branch, not main, so each logo edit gets a Vercel preview build with
  /preview/logos (production builds don't have it)?

## Still placeholder
- GitHub activity on Vercel: the 2026-10-01 seed until GITHUB_TOKEN is set there (M10 adds the daily
  refresh)
- Bio
- Projects (4)
- Experience: 2 placeholder roles (one is ongoing, so "Present" shows), the degree and coursework
- public/resume.pdf
- Photos and project images (hero avatar is public/placeholders/avatar.svg; project images are
  src/assets/projects/project-1..4.svg)
- Hero status line wording
- Contact line wording (site.contact)
- public/og.png shows the placeholder status line
- Experience logos: src/assets/logos/placeholder-square.png and placeholder-wide.png
- Tech stack set (src/data/tech.ts)

## Remove or exclude before launch
- /styleguide (src/pages/styleguide.astro, noindex): filtered out of the sitemap (M8); delete in M11.
- /preview/logos and /preview/og (src/previews/, noindex): never built in production and filtered
  out of the sitemap (M8). Keep both after launch: logo crops, and the OG image source.
