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
- [x] 9b Background fix and project cards (feat/project-cards)
- [x] 9c Scroll reveals and project filters (feat/project-filters)
- [x] 9d Footer cleanup and tech-to-projects (feat/tech-to-projects)
- [x] 9e All projects overlay (feat/all-projects)
- [x] 10 GitHub data refresh (chore/github-refresh)
- [x] 10a Project metrics (feat/project-metrics)
- [x] 10b Pages CMS (feat/cms)
- [x] 11 QA loop and launch (chore/qa)
- [x] Wide layout and card frames (feat/wide-layout)
- [x] Projects section (feat/projects-section)
- [x] Technology filter (feat/tech-filter)
- [x] Pinned sections (feat/pinned-sections)
- [x] Smooth entrances (feat/smooth-entrances)
- [x] Eased wheel scrolling (feat/wheel-easing)
- [x] Hero layout (feat/hero-layout)
- [x] Phone layout (feat/phone-layout)
- [x] Background washes (feat/background-washes)
- [x] Tilting project cards (feat/card-lean)
- [x] Education card photo (feat/edu-background)
- [x] Light mode (feat/light-mode)
- [x] Fuller page (feat/fuller-page)

## Tweaks backlog
Small polish items, worked in batches (one branch per batch, one commit per tweak). Nothing open.

## Done
Polish batch 1 (chore/polish-1):
- [x] Nav, all widths and the mobile menu: removed the Contact link; Experience, Projects and Stack
  keep their even 20 px spacing, Resume stays. Nothing else linked to #contact.
- [x] Hero: the status line is now a map pin and "Virginia" (muted, `small`, visually hidden
  "Location:"), `location` in site.ts; public/og.png regenerated with it.
- [x] Hero: the name sits right of the photo, centered on it, same type; the photo grew from 72 to
  124 px (128 from 768) so the row keeps its height; the title moved 0 px at 390, 768 and 1440.
  Virginia sits under the name (Aarush's pick).

Polish 2a: frosted-glass cards (chore/polish-2a):
- [x] The education tile, the featured project cards and the All projects cards share one material,
  `glass-card` (DESIGN.md 8.8): real blur at rest (15 px, saturate 150%), a diagonal white sheen (7% →
  2%), grain at 3.5%, a 1 px edge with a top-left glint, a soft drop shadow. The UVA ring, the accent
  glare, every hover motion, the sizes and the layout are unchanged; all text keeps AA (8.25).

Polish 2b: tech tiles without link previews (chore/polish-2b):
- [x] Tech stack tiles and project-card tags (the grid's and the All projects overlay's) are
  `<button type="button">`s with no `href` or `title`, so hovering one shows no link preview and no
  tooltip at any width. The tiles' plain `#projects` / `/projects` links stay in the HTML for no JS, and
  the script swaps them for buttons on load. A press pushes `#projects?tech=<slug>`, scrolls and
  reorders as in 9d. Back and Forward, the pill and clear, keyboard and focus, and the look and hover
  are unchanged (the screenshots match main's pixel for pixel; DESIGN.md 8.19, 8.26).

Polish 2b2: reload scroll jump fix (chore/polish-2b2):
- [x] A reload always opens at the top, however fast or often (it landed halfway down, at the URL's
  stale `#projects` fragment, and stayed there). A `?tech=` filter in the URL survives a reload without
  scrolling; only a fresh visit to a shared link lands on the projects (at once, under the header);
  `#all-projects` reopens the overlay with the page behind at the top. Back/Forward still return to
  where each entry was left. Scroll-spy and the nav wave never write to the URL. Inter is preloaded and
  both fonts are `optional`, so no font swap moves the page (DESIGN.md 2.4, 8.27, 8.28; since Smooth entrances the page waits
  for them instead).

Polish 2c: nav color wave in sync with scrolling (chore/polish-2c):
- [x] The nav's purple slides like one color in the direction of travel: moving right, the old item
  drains left to right and the new one fills left to right; moving left, both run right to left. One
  front at one speed carries the drain straight into the fill (`--wave-sweep`, 250 ms across the bar;
  the longest wave ends at ~390 ms), items it crosses light up in passing (round 2: the selection moves
  through the words), a nav click plays one wave, a change
  mid-wave redirects from the letters' current colors, and scrolling up into the hero drains toward the
  bar's start. The scroll-spy switches at 40% of the viewport with a 24 px buffer (DESIGN.md 8.9, 8.29).

Polish 2d: no stuck outline after closing the overlay (chore/polish-2d):
- [x] "View all projects" no longer keeps a purple ring and accent border after the overlay is closed
  with a click or tap (X or backdrop), at any width. Cause: WebKit rings every script `focus()`, and
  Chrome carried the X's ring over after a keyboard open. Focus still returns to the button; the ring
  shows only after a keyboard close (Esc, Enter or Space on the X), via `focus({ focusVisible })`, with
  a `data-quiet-focus` fallback for browsers without the option. Rings were already `:focus-visible`
  only and button/link hovers already gated on `(hover: hover)` (DESIGN.md 8.21, 8.30).

Polish 2b3: mobile Safari scroll jump fix (chore/polish-2b3):
- [x] Scrolling on an iPhone no longer jumps back and snaps. Two causes: the footer wordmark's scroll
  reveal hung 20 px below the page until it landed, so the page shrank under a fling reaching the footer
  and pulled the position back (measured: up to 20 px); and 2b2's script wrote `history.replaceState` at
  every pause in a scroll, mid-gesture on touch. The wordmark's rise is clipped (the page height is
  constant), positions are remembered by Navigation API entry key with no history writes while
  scrolling, the body's full height is `svh`, and the menu and the overlay use an iOS-safe scroll lock
  that gives back the exact position. Round 2 (Aarush, on his iPhone: the scroll bar still jumped back at the
  start of every scroll): the top reading-progress bar was drawn wrong in WebKit (at the square of the
  progress, flipping to the right value for single frames as a scroll began); both of its keyframes are now
  written out and it tracks the scroll exactly. Reveals, the nav wave, the cursor grid, the hero intro and
  2b2's reload behavior are unchanged (DESIGN.md 8.27, 8.31, 8.32).

Polish 2e: the main projects section always shows 4 (chore/polish-2e):
- [x] The Projects grid shows exactly four cards (fewer only when fewer projects are visible). No filter:
  the featured four by featured order. A technology: every visible project in All-projects order, the ones
  using it first, the first four; more than four shows "View all N <Tech> projects", which opens the
  overlay with it. Clearing brings the featured four back. Leaving cards fade and sink 16 px out of the
  flow, so the grid never holds more than four mid-swap. One filter everywhere: the overlay opens with it
  (pill next to the X), the overlay's pill x clears it everywhere, the X, Esc, backdrop and Back keep it;
  `#projects?tech=` and `#all-projects?tech=` keep the state; every tile filters the grid. Announced
  ("Showing the first 4 Python projects"). Reduced motion: instant (DESIGN.md 8.33, 8.34).

Polish 2f: overlay X hover and click animations (chore/polish-2f):
- [x] The All projects X, all widths. Hover and keyboard focus: a frosted disc fades in behind it, the X
  (and its ring) turn accent, the X turns 90° and grows to 1.08 (`--dur-base`, `--ease-out`; back at
  `--dur-base-out`). A close with the X (click, tap, Enter, Space) or Esc: the button presses to .88
  (`--dur-fast`), then the X's strokes un-draw from their ends to the center while it turns 45° more, as
  the overlay fades; closing waits 90 ms at most for the press. Touch: press and collapse only, and no
  hover look after a tap open (WebKit had it on every open). Reduced motion: the colors only, at once.
  Size, position, label and polish 2d's focus handling unchanged (DESIGN.md 8.35, 8.36).

Polish 2g: many more project colors (chore/polish-2g):
- [x] Accent, Shimmer start and Shimmer end each pick Auto: match cover image (default for new projects),
  Image color 1-5, one of 18 named presets or Custom hex (with Accent hex, Shimmer start hex, Shimmer end
  hex); the shimmer also has Match accent (new projects: Match accent -> Image color 3). Presets are
  tokens in tokens.css (12 new: Indigo, Sky, Ice, Cyan, Teal, Mint, Lime, Sunflower, Amber, Coral, Orchid,
  Lavender), each 5:1+ on the card. The build extracts five colors per cover with sharp
  (src/data/image-colors.json) and lightens them in OKLCH to 3:1. Every choice is enforced (accent 3:1,
  shimmer 4.5:1 at every frame, glare sized per color), with a warning naming the project and field.
  /preview/colors on preview builds; cms:check syncs options and labels and rejects a bad hex. Existing
  projects keep their colors, pixel for pixel (DESIGN.md 8.37, CMS.md Project colors).

Polish 2h: easing curves on buttons and hovers (chore/polish-2h):
- [x] Every transition, keyframe animation and Web Animations call uses a curve by role, from four tokens
  (`--ease-out`, `--ease-in-out`, and new `--ease-in`, `--ease-spring`). Hover-in ease-out, hover-out
  ease-in-out at 1.3x. Presses go down to .97 (was .98) on ease-out and spring back. The Resume sweep,
  the GitHub/LinkedIn/Live demo icon fills and the email border accelerate and settle (ease-in-out both
  ways). The email's copy icon and the All projects X's 90° turn pop on the spring (overshoot, then
  settle). Every link arrow shoots out to ~4.5 px and bounces back to its usual 2 px (new
  `--ease-bounce`); on the Resume, GitHub, LinkedIn and Live demo links it runs at 0.8x the fill. The X's turn runs over --dur-slow so its curve shows,
  and the X grows to 1.15 (was 1.08) as it turns. The menu close, overlay close, cards leaving the grid, the tech pill
  and the copy hint exit on ease-in. The nav wave's in-passing letters and the metric flicker no longer
  use ease-out or linear. Durations, effects (apart from the press depth), reduced motion and layout are
  unchanged. No `transition: all` existed. Audit and site 3's measurements: DESIGN.md 8.38; before/after
  frame sheets in qa/polish-2h/.

Polish 2i: first-scroll entrance animations (chore/polish-2i):
- [x] Each section plays a short entrance the first time it nears the screen, then stays put (no replays
  until the next page load). Eyebrows fade in as their letter-spacing settles; headings slide up line by
  line from behind a mask; Experience's roles rise as the timeline draws down and their circles pop, and a
  UVA light runs once around the education tile; project cards keep 9c's rise, then the View all buttons;
  tech tiles pop group by group (30 ms apart); the calendar wipes in by week columns, then its text; Let's
  talk staggers like the hero; the footer fades. Aarush's follow-ups, so the first scroll is easy to see:
  entrances run at 1.5x the motion tokens (sequences end by ~1.1 s), move on a new `--ease-entrance` (eases
  in, runs, lands slowly; each piece appears first, then moves), and start once a piece is 12% of the
  screen above the bottom edge.
  A fast scroll never leaves anything hidden (a piece passed before it played just appears); a reload
  plays like a fresh visit. Layout, the hero intro, 9c's cards and parallax, hovers and 2b3's scroll fix
  are unchanged (DESIGN.md 8.39).

Polish 2j: subtle interactions on the other elements (chore/polish-2j):
- [x] Seven small hover and keyboard-focus effects, on the motion tokens and 2h's curves. The header name fades to
  purple and shrinks a little, and bounces in size when clicked; the menu's numbers slide 4 px toward their label; project tags lift
  1 px with a brighter border; linked tech tiles lift 2 px as their logo tilts on the arrows' bounce;
  contribution days grow to 1.2 while their tooltip shows, and the tooltip fades in; a text-color underline
  draws under Let's talk while any of its links is hovered or focused; footer links grow an accent-2
  underline from the left. Touch gets tap-safe versions only; reduced motion keeps the color changes,
  instant. Layout and every resting pixel unchanged (DESIGN.md 8.40). Also fixed: clicking the name scrolls to
  the top every time in Safari (a second click used to bounce back; DESIGN.md 8.27). The experience entries no
  longer show tech tags; the project cards keep theirs (Aarush).

Polish 2k: uniform project card outline (chore/polish-2k):
- [x] The featured cards and the All projects cards, at every width, rest in one even 1 px outline in a new
  token, `--color-border-card` (`#2e2e2e`, opaque), on all four sides and corners; polish 2a's top-left glint
  and see-through edge are gone (it read 106 at the top-left corner and 40-47 elsewhere; now 46 all round).
  The frosted fill, the accent ring and glare on hover, the education tile's UVA ring, the sizes, focus and
  every animation are unchanged (DESIGN.md 8.8, 8.41).

M11: QA loop and launch (chore/qa):
- [x] Visual QA in WebKit 26.6 (the Safari check) and Chromium at 1440/768/390, against the three references,
  DESIGN.md and the hireability checklist, in three rounds (captures in qa/round-1..3/, local). Type, spacing,
  gutters, header, sections, chips, fold and horizontal scroll all match the spec; layout boxes agree within
  1 px between the engines. Fixed: the menu's X and Menu button kept a focus ring after a tap (WebKit), project
  tags had a 22 px hit area (now 30, 44 on touch) and tech tiles 42 (now 44), the menu vanished on close in
  Safari (now fades as in Chrome), WebKit made the menu dialog itself a Tab stop.
- [x] Fresh-eyes review (a subagent shown only the 390 and 1440 screenshots, as a recruiter with 30 seconds):
  it read "UVA CS student who builds full-stack web apps and ML projects" at once and would click Resume, then
  a Live demo. Fixed from its list: "View all repos" is now "All repos on GitHub", a missing link's note sits
  above the card's links so link rows line up, and the phone calendar says "last 26 weeks shown". The rest
  are past decisions or content (Open questions below, and the PR).
- [x] Cursor glow lit lines raised to "strong" (decided after 9c): 21 / 19.8 / 18.6 / 12.9%.
- [x] Accessibility: keyboard walk in both engines (skip link first, a ring on every stop, nothing under the
  header, the calendar one stop, menu and overlay trap focus and return it), reduced motion (nothing hidden,
  nothing moving), axe-core WCAG 2.0-2.2 A/AA on every page and state: no violations.
- [x] Lighthouse mobile (local production build): home 100 / 100 / 100 / 100 in three runs, /projects/ 100s,
  404 100 / 100 / 100 with SEO 63 (its intended noindex). No console errors in either engine.
- [x] CMS round trip: one Pages-CMS-style save per section on a scratch branch, built locally and on its
  Vercel preview; every edit showed and /resume.pdf served the newly chosen file byte for byte; branch deleted.
- [x] Launch prep: /styleguide deleted; `site` was already https://www.aarushpenmetsa.com; sitemap, canonicals,
  og:url/og:image, JSON-LD and robots.txt use it on a production build (3 pages).

Polish 2l: center the footer (chore/polish-2l):
- [x] The footer's © line and design-credits line are centered on the page at every width (within 0.01 px,
  320-1440, WebKit and Chrome). Cause: the column was already centered, but its text started at the left
  edge (`text-align: start` in the 720 px box: the © line sat 217 px left of center at 1440 and 768, 36 at
  390). `text-center` and `text-wrap: balance` on the lines' block; a line that wraps (the credits, 519 px
  and down) splits into two even, centered halves. Text, links, their underline growth, focus, contrast and
  the layout are unchanged (DESIGN.md 4.8, 8.43).
- [x] Round 2 (Aarush): the big grey "Aarush" wordmark is centered on the page too, on phones and laptops.
  It sat on the column's left edge (its letters' middle 43 px left of center at 1440 and 768, 56 at 390);
  `text-center` on its box puts its text box exactly on the center at every width from 320 to 1440 (WebKit
  and Chrome), never clipped. The letters as drawn sit 2.5-2.75 px right of center from 768 up and about 1 px
  at 390, because the crop cuts the "A" narrow (DESIGN.md 8.43).
- [x] Round 3 (Aarush): the "Design inspired by …" credits line is removed (Settings' footer credits is now
  empty; the field stays, so filling it brings the line back), and the wordmark is a little bigger on phones:
  80 px below 768 (was 70; 180 from 768 up as before), the largest round size that still fits at 320. Still
  centered at every width and never clipped; no horizontal scroll (DESIGN.md 2.3, 4.8, 8.43).

Polish 2m: more breathing room on mobile (chore/polish-2m):
- [x] Phones (below 640 px) get a 56 px gap between every two sections (40 before; one token,
  `--space-section`), so each reads as its own block. The hero's top, /projects' top, the 404 and the overlay's
  bottom keep 40 (`--space-edge`): they're page edges.
- [x] Inside Tech stack, GitHub activity, Let's talk and the footer, on phones: 4 px under each eyebrow, 24 under
  each heading; tile rows, group headings and groups 12 / 12 / 24 apart; the activity text lines 8-16 px apart
  (no longer touching the link row); the contact rows 24 / 16 apart, the links 12 apart (all 44 px tall), its
  paragraph at 16/26; the footer 32 under its rule and 40 above the wordmark. Tiles wrap as before.
- [x] Nav jumps and shared `#section` links still land with the eyebrow 40 px under the frosted nav (sections'
  `scroll-margin-top` is 48 on phones). 640 px and up is pixel-identical to main (640, 700, 767, 768, 1440 in
  WebKit; 768, 1440 in Chrome); 2b3's iPhone fling test passes in WebKit, Chrome and the no-Navigation-API
  fallback (DESIGN.md 2.5, 4.5-4.8, 8.44).

Polish 2n: editable tech stack groups (chore/polish-2n):
- [x] The Tech stack's four fixed categories are now Tech groups, a Pages CMS collection right after Technologies
  (listed by order, showing name, order and visible): one file per group in src/content/tech-groups/ with a name, a
  description (CMS only), an order (steps of 10) and a visible toggle. Languages (10), Frameworks (20: frameworks and
  libraries of every kind, ML and data included) and Developer Tools (30). Each technology's Group is a reference to
  one, stored as the group's file name; the category select, Sections' category order, their cms:check sync and
  src/data/tech-categories.ts are gone.
- [x] Mapping: Languages: Python, TypeScript, Java. Frameworks: React, Astro, Tailwind CSS, FastAPI, Spring Boot,
  PyTorch. Developer Tools: Git, Docker, PostgreSQL. FastAPI 40, Spring Boot 50, PyTorch 60 and PostgreSQL 40 were
  renumbered so the merged groups read frontend, backend, ML; every other field is unchanged.
- [x] The section shows the visible groups in order, each with its visible tiles; a group with none is skipped; a hidden
  group's technologies still tag and filter projects. Tiles, wrapping, hovers, the 2i wave and 2m's spacing are
  unchanged; with one group fewer the section is 350 px at 1440 and 768 (428) and 424 at 390 (514) (DESIGN.md 4.5,
  8.45; captures in qa/polish-2n/).
- [x] cms:check: a technology in a missing group fails the build, naming it and saying to pick another group; a hidden
  group prints a note listing the technologies it leaves out; two groups with the same name print a warning. An empty
  group reads "Required". icons:check lists each technology's group. Also fixed: cms:check crashed instead of reporting
  a color preset named like a fixed choice.
- [x] CMS round trip on a scratch branch, each save checked on its Vercel preview: "Machine Learning" (25) added with
  PyTorch moved into it (between Frameworks and Developer Tools); Developer Tools renamed "Tools & Platforms" (same
  file, same tiles); that group hidden (gone from the stack, the build log's note listed Git, Docker, PostgreSQL, and
  Project One's PostgreSQL tag still filtered); Languages deleted with three technologies in it (the build failed with
  one line each for Java, Python and TypeScript, and the branch's preview kept the last good build). Branch deleted.

CMS drafts and Publish (chore/cms-drafts):
- [x] Pages CMS edits the `drafts` branch: every Save is a commit there (kept on GitHub across entries, tabs and
  devices), and Vercel never builds it (`vercel.json`, `git.deploymentEnabled.drafts: false`).
- [x] A **Publish** button in the Pages CMS sidebar (a root `actions` entry in .pages.yml, dispatched on main) runs
  Publish drafts. That fast-forwards main to drafts, or merges them with a `content: publish drafts` commit if main
  moved. It runs the same `npm run build` as Vercel on the result first, and pushes only if it passes. That is one
  production deploy for any number of saves, and content Vercel would reject never reaches main: the run fails
  with the file and field in its summary and annotations. After a publish it moves drafts up to main and lists the
  published files. "Nothing to publish" when drafts adds
  nothing; a conflict fails with the file names and how to resolve them.
- [x] Sync drafts with main merges every push to main into drafts (code PRs, saves made on main), so the forms on
  drafts stay current and Publish stays a fast-forward; three tries if a CMS save lands mid-run.
- [x] Both scripts run against a scratch repo: no drafts branch, nothing to publish, fast-forward publish, sync after
  a code push, merge publish after main moved, conflict (both fail cleanly, nothing pushed). Build gate run on a
  worktree: broken YAML (cms:check) and an empty required field (Astro schema) each stop it, and each names the
  file and field. docs/CMS.md: Editing
  and publishing.

Spacing and type rhythm (polish/rhythm):
- [x] Every section is 96 px from the next from 768 (72 below, 640-767 included), hero → Experience through Contact →
  footer, from `--space-section` alone (the hero lost its bottom padding). Landings still put each eyebrow 40 / 64 px
  under the header.
- [x] Every section header: 4 px eyebrow → heading, 20 px (16 below 768) heading → content, Contact and /projects too.
- [x] Section headings are fluid, 24 px at 390 to 30 at 1440 (line 1.2); card titles unchanged. Line masks still work.
- [x] Hero: the name grows from 36 px at 390 to 52 at 1440 (line 1.05, -2%), on one line from ~467 px; role line and
  one-liner 18 px (role 500). Everything down to the email pill is above the fold at 390 x 844; below 368 px the
  photo is 96 px so nothing scrolls sideways at 320.
- [x] Tech stack: 12 px label → tiles, 24 px between groups, every width.
- [x] Hero and Contact buttons: every two neighbors (and stacked rows) 24 px apart edge to edge, 44 px targets kept.
- [x] Activity: the graph and its legend end flush with the column at every width (days stay 10 px squares).
- [x] `qa/rhythm/measure.mjs` prints every gap; before/after in DESIGN.md 8.46. Lighthouse mobile 100s, CLS 0.

Card text tiers (polish/card-text):
- [x] Project cards read in tiers instead of one block of gray: the metric text is `text-subtle` (like the role
  line and the link note), a step under the summary's `text-muted`; the icons keep the card's accent, the users
  dot stays green. 6.46:1 at rest, 5.81 under the hovered glare.

Color system (polish/color-system):
- [x] `--color-text-muted` is a warm gray, `#d2d2c8` (OKLCH .861 / .014 / 107): `#d1d1d1`'s lightness at the cream
  text's hue. Contrast re-run (models and rendered pixels, `qa/color-system/`): 13.79:1 on black, 11.10 under a hovered
  card's glare, 9.70 on a rendered lit line; every text color still clears 4.5:1 (floor: accent-4 4.52 rendered).
- [x] Five section colors: `--color-accent-5` aliases `--color-project-amber`, and Contact uses it (only its eyebrow
  reads `--section-accent`; amber from the entrance's first frame; 11.03:1 on black, 7.85 on a lit line).
- [x] Metrics: text in the warm muted gray, only the icon in the card's accent; the users dot stays `--color-live`.
  `--color-metric` had no other reader and is removed. Icons are decorative; lowest 3.03:1 (RoomMate's image violet
  under the hovered glare).
- [x] Education tile: at rest the neutral `--color-border-card` edge (`#2e2e2e`, the project cards'); the UVA ring
  fades in on hover (fine pointer) or `:focus-within` over `--dur-base` / ease-out, back on `--dur-base-out` /
  ease-in-out; one frame under reduced motion; never on touch. Checked in Chrome and WebKit.

Education entrance (fix/edu-entrance):
- [x] The UVA light that runs around the education tile on its first scroll-in no longer stutters. It turned
  at an even angle around the tile's center, which on the wide tile (5:1 at 1440 and 768) crawled through the
  long edges and jumped up to 186 px in one frame across their ends. It's now dashes along an SVG outline of
  the ring, moving at an even pace (about 50 px a frame at 60 Hz), corners included; starts at the top-left
  corner. Same frame cost as before in Chrome (4x CPU) and WebKit; reduced motion still shows nothing.

Project cards v2 (feat/project-cards-v2):
- [x] Image frames: `imageFrame` (none | browser | phone, default none) and `moreImages` (up to 2, phone only) in
  the schema, Pages CMS (after Image focus) and docs/CMS.md. The image box stays 16:10 in every frame (219.75 px
  on a 352 px card, as before). Browser: an inset window with a 28 px bar (dots, the demo's hostname), the
  screenshot from the top. Phone: 1-3 phone outlines on a faint accent glow, the middle of three larger and in
  front. astro:assets files sized for each frame; the overlay's cards use them too (DESIGN.md 4.4, 8.47).
- [x] Card balance: the link note sits on the link row after the links; metrics over 40 characters print a
  `[metrics]` build warning (the CMS field says so). Neurotech's empty band: ~110 → 64 px today, 24 px once
  RoomMate's metrics fit one line.
- [x] Project dates: optional `start` / `end` months and `current`, shown after the role ("Solo, full-stack ·
  Dec 2025 – Present") via src/lib/dates.ts; nothing without a start; ordering unchanged.
- [x] "View all projects" and the All projects overlay render only with more than four visible projects;
  /projects is still built.
- [x] Tag hit areas on `::before`: 30 px tall on fine pointers, 44 on coarse, never overlapping a neighbor's.
- [x] Lighthouse mobile 100 ×3, CLS 0; no horizontal scroll 320-1920 (Chrome, WebKit).

Project card follow-ups (fix/project-cards-followups):
- [x] "View all projects" and the All projects overlay always render again; a shared `/#all-projects` opens the
  overlay as before (Chrome, WebKit), so it needs no redirect to /projects.
- [x] The metric warning's limit is 60 characters (about two lines; 40 still fit one). RoomMate's 70-character
  metric still warns.
- [x] On touch, a tag chip is at least 36 px wide, name centered, so every tag's area is 44 × 44 (C included)
  without overlapping; unchanged with a mouse (DESIGN.md 8.48).

Smaller elements (polish/elements):
- [x] Tech chips: tried a project count on linked chips ("React · 2") in place of the phones-only arrow; reverted
  after the preview (Aarush): the arrow below 768 px and nothing from 768, as on main.
- [x] Footer wordmark: the full name, fitted to the column (97.6% of it) with no script, fading out through a
  mask instead of the hard crop; the first name below 640 px where the full name would be under 48 px (viewports
  under 458). Decorative generated content, fixed box height, the fade-in entrance kept.
- [x] Education: optional `gpa` ("4.0/4.0", validated) and `honors` in the schema, the Education form and
  docs/CMS.md; one line after the date, "GPA 4.0/4.0 · Dean's List", `small` muted, read "GPA 4.0 out of 4.0".
  uva.yml left empty.
- [x] Mobile menu: GitHub and LinkedIn as 44 px icon squares between Resume and the email, the row joining the
  links' entrance stagger.
- [x] Education tile: the UVA light that ran around its ring on the first scroll-in is gone (Aarush, after the
  PR); the tile still rises in with the roles, and the UVA ring still shows on hover.
- [x] Lighthouse mobile 100 ×3 (CLS 0); build, astro check, cms:check pass.

Footer first name (polish/footer-first-name):
- [x] The footer wordmark is the first name only, as wide as the column at every width (202 px type from 768,
  101 at 390; it was the full name at 81 px), with the same fade mask, fixed box and fade-in entrance.

Activity on phones (fix/activity-mobile):
- [x] The Less-More key right-aligned under the graph at every width. Below 768: the total, "Updated", and "View
  profile" each on its own line with room above the link, the same at every phone width. From 768: "View
  profile" beside the total, "Updated" under them (Aarush, after the first version). DESIGN.md 4.6. Lighthouse
  100 ×3, CLS 0.

Skim-proof scroll entrances (polish/motion-skim):
- [x] Entrances start as a piece nears the screen (5% below it; it was 12% onto it), a group's staggers spread
  over 180 ms at most (`--stagger-cap`, the calendar's column wipe too), and a fast move (over 2 screens a
  second) or a jump (in-page link, tech tile or tag, hash change; for 1 s) shows every waiting or running
  piece on or above the screen at once. Looks, durations and pace unchanged.
- [x] `qa/motion-skim/skim.mjs` passes in Chromium and WebKit at 1440 and 390 (main: 0% of pieces visible
  100 ms after each section enters; now 100%); a menu jump into Stack lands with every piece visible.
- [x] No long task during the skim at 4x CPU; Lighthouse 100 ×3, CLS 0; the polish 2i entrance rules pass.
- [x] Print fallback fixed: without `beforeprint`, print media left 40 pieces invisible.

Activity gap (fix/activity-gap):
- [x] From 768 the Less-More key joins the total and View profile on one row, so the text sits 11 px under the
  tiles (it was 35); the 40 px before View profile is unchanged, phones are unchanged. Lighthouse 100 ×3, CLS 0.

Resume name and search data (chore/resume-seo):
- [x] /resume.pdf is sent as `Content-Disposition: inline; filename="Aarush-Penmetsa-Resume.pdf"` (a header
  rule in vercel.json; the URL is unchanged), so a saved copy has the name. Noted in docs/CMS.md.
- [x] Person structured data: `alumniOf` (UVA), `worksFor` (the first current role on the timeline),
  `knowsAbout` (the Tech stack's technologies, in page order) and `image` (Settings' photo as a 512 px JPG,
  left out while it's the placeholder SVG). Lighthouse SEO 100.

Wide layout and card frames (feat/wide-layout):
- [x] CLAUDE.md: "Locked for the scroll redesign" (content, colors and fonts, hero, card interactions, order).
- [x] The scroll progress bar is gone, with `--scroll-lock-progress`; `hold()` still pauses scroll-driven animations.
- [x] The column is 1056 px (`--container-page: 66rem`); body text stays at 65ch.
- [x] /projects: two 492 px cards 24 px apart, image `sizes` to match; the generated widths already cover 2x.
- [x] A solid 3 px (4 from 640) frame in each project's accent around its image, in every frame type and the overlay.
- [x] `ui/SectionStage.astro`: Experience, Tech stack, Activity and Contact show their title beside their content from
  1024; identical to before below that. Measured in DESIGN.md 8.49.

Projects section (feat/projects-section):
- [x] Projects uses `SectionStage`: the title on the left, the featured projects stacked on the right as landscape cards
  from 768; two portrait cards side by side at 640-767, one column below.
- [x] A tech tile or a featured card's tag opens All projects with it first; closing it leaves the page exactly where it
  was, with focus back on the tile or tag. The section's own filter, pill and "View all N" link are gone.
- [x] The image zoom starts with the card and slows down with its tilt (`--ease-glide`). Measured in DESIGN.md 8.50.

Technology filter (feat/tech-filter):
- [x] All projects has a "Filter by tech" checklist in its bar (its own row on phones): any number of technologies,
  chips in the button's place, three and a half at most before the row fades and scrolls.
- [x] Matches glide to the front in color, the rest turn grey; the first order comes back with the last chip.
- [x] Shared links take several technologies and are right from the first paint; closing resets the filter.
- [x] The "<Tech> first" pill, `tech-order.ts` and the generated order CSS are gone. Lighthouse mobile 100 ×3. Measured in
  DESIGN.md 8.51.

Pinned sections (feat/pinned-sections):
- [x] Each section's title holds still while its content scrolls past, then fades out as the next takes over; below 1024
  it's a row under the header. CSS only: sticky and scroll-driven animations.
- [x] Content fades out under the header as it leaves; project cards keep their frosted glass. Nothing is left dim where
  the page or the All projects menu ends.
- [x] Nav links land a title exactly on its pin, tabbing backwards never hides a control, and the menu and overlay move
  nothing behind them (in Firefox too, where the header used to jump). Lighthouse mobile 100 ×3. Measured in DESIGN.md 8.52.

Smooth entrances (feat/smooth-entrances):
- [x] Every piece fades in and rises 28 px over 0.84 s, starting a fifth of the way up the screen, or once the page has
  been still for 250 ms. A fast scroll or a jump plays every entrance it passed, in full.
- [x] The roles, education tile, cards and projects' buttons really fade in Chrome (they popped in since Pinned sections).
- [x] The first visit opens in Manrope and Inter, never Arial: the page waits for its fonts, 3 seconds at most.
- [x] All projects opens with the page's header turning into its title bar; the body opens as before.
- [x] All projects closes in two parts, 546 ms: the projects go up like a blind with a blur on its edge, and the title bar turns
  into the page's header. As it opens, the first cards rise in after the panel again.
- [x] The Tech stack section's heading reads "Tech Stack". Measured in DESIGN.md 2.4, 8.21, 8.39.

Eased wheel scrolling (feat/wheel-easing):
- [x] A mouse wheel or trackpad glides the page to a stop, with Lenis (`ui/SmoothScroll.astro`, home page only). Touch, keys,
  the scrollbar, find-in-page, nav links and Back/Forward stay the browser's. Phones and reduced motion never download it.
  The feel is two numbers, `DISTANCE` and `LERP` (DESIGN.md 8.53).

Hero layout (feat/hero-layout):
- [x] From 1024 the hero uses the sections' two columns: the photo above their titles, as tall as the text beside it, and the
  name, role, one-liner and buttons on the content edge. The name fills its column.
- [x] 640-1023: the photo beside the name and role. Phones: one stack. The location sits beside the role line.
- [x] The intro's five groups are the photo, name, role with location, one-liner and buttons. Measured in DESIGN.md 4.2.

Phone layout (feat/phone-layout):
- [x] The phone header is the full name and the menu button. Resume is in the hero, the open menu and Contact.
- [x] Every button is as wide as its text, with 44 px touch areas.
- [x] The roles are one open list below 640: logo, org and place, then title, dates and bullets at full width, with a fading
  line between them. Identical to before from 640.
- [x] The education card, on phones: the degree first, then the school beside its logo, then one course a line. The degree
  reads "Bachelor's in Computer Science" everywhere.
- [x] All projects and /projects have compact cards below 640, and every card's text ends as far from its edge on all sides.
- [x] The menu unrolls from the header and rolls back into it, while three bars fold into the X and back. A tap halfway turns
  it around. Measured in DESIGN.md 8.54.

Background washes (feat/background-washes):
- [x] Each section's accent sits very faintly at the page's edge, on alternating sides, and fades out before the text. Five on the home
  page, two on short pages. They stand still. Specs in DESIGN.md 8.6, contrast in 8.7, measured in 8.55.

Tilting project cards (feat/card-lean):
- [x] The featured card in focus is straight and in full color. The one below leans and is a little faded, the one above leans slightly the
  other way, and the one after next swings in from its own angle. Each change is one small spring.
- [x] The mouse or the keyboard straightens a card. Its hover, the entrance, the fade under the header, All projects and /projects are as
  before. Specs in DESIGN.md 4.4, measured in 8.56.
- [x] Every first-scroll entrance starts sooner: 8% up the screen (20%), or 150 ms after a stop (250). Same fade.

Education card photo (feat/edu-background):
- [x] The UVA Rotunda at dusk is behind the education card, whole at every width, slightly blurred and darker, with the text as readable as
  before. Specs in DESIGN.md 4.3, measured in 8.57.
- [x] Pages CMS, Education: Background photo, a live Background preview to drag and zoom the photo on the real card, and Background crop.

Light mode (feat/light-mode):
- [x] A light theme on cream, `#f8f6ef` with near-black text. Each section keeps its color, deepened. Dark mode is as before, apart from the
  switch in the header. Specs and measurements in DESIGN.md 8.58.
- [x] The switch is in the header at every width: a moon in dark mode, a sun in light mode, one turning into the other.
- [x] The first visit follows the device and keeps following it. Using the switch overrides that and is remembered; choosing what the device
  already has goes back to following it.

## Decisions
(date - decision - why)
- 2027-01-02 - Fuller page, after the PR: the dark background is black again with its old surfaces, and its grid, squares and washes are fewer and fainter; the colors stay
  (Aarush: it looked cluttered and unprofessional). Undoes 3 and 5, and reduces 4 in the dark only. Light mode keeps all of it, pixel for pixel. How much less is Claude's.
- 2027-01-02 - Fuller page, after the PR: nothing in view turns gray on its way out (Aarush: the Experience section did, scrolling fast). A title leaves with its section's last piece,
  pushed by the next, and content fades over 64 px, not 112. Fast scrolling plays entrances at twice the pace (Claude) - replaces "the full entrance at any speed".
- 2027-01-02 - Fuller page, after the PR: the line under a title starts to fill a third of the screen from the top, and a project card takes the focus a third of the way up (Aarush:
  both came too late). A card keeps the focus until its top is under the header (Claude) - otherwise the Projects link landed on the first card already leaning.
- 2027-01-02 - Fuller page, after the PR: the All projects menu's background is 72% black in the dark (60) and 92% cream in the light (82) (Aarush; the numbers are Claude's).
- 2027-01-02 - Fuller page: suggestions 1 to 8, 10 and 11 accepted, none declined (Aarush; the design, values and code are his). There is no 9: the large name at the
  bottom stays gray. Each is its own commit.
- 2027-01-02 - Fuller page, 1: new section colors, calendar colors and light card colors in both themes (Aarush) - pink and aqua were neon on black, and blue, teal and
  magenta cold on cream. His exception to the locked colors, as are 2, 3, 5, 6 and 8. The amber preset stays.
- 2027-01-02 - Fuller page, 2: deeper ink and whiter cards in light mode (Aarush).
- 2027-01-02 - Fuller page, 3: the background is #0d0c12, not pure black, and the surfaces follow (Aarush) - replaces M9c's black. The link preview was rebuilt with it.
- 2027-01-02 - Fuller page, 4: six patches of grid and a few colored squares in the margins; they don't move (Aarush).
- 2027-01-02 - Fuller page, 4: the squares start 36rem from the center, not 34, and a column the screen would cut isn't drawn (Claude) - 34rem is halfway between two
  lines of the hero's grid, so a line ran through each square. They're placed three times, not repeated: Chrome blurred them.
- 2027-01-02 - Fuller page, 5: stronger washes in dark mode (Aarush).
- 2027-01-02 - Fuller page, 6: section titles are in their section's color (Aarush). The All projects menu's title keeps the text color (Claude) - it's inside the Projects
  section, but it turns into the header's name.
- 2027-01-02 - Fuller page, 7: large outlined numbers beside the titles from 1024 px, hidden from screen readers (Aarush).
- 2027-01-02 - Fuller page, 8: each project card is tinted with its own color (Aarush).
- 2027-01-02 - Fuller page, 8: the glare rule looks at where a card's text sits, and never goes under 3% for its sake, except for the gray text (Claude) - the old rule gave
  both projects a 0% glare on the lighter cards, so hovering lost its light. They have 4 and 3.5% (6.5 and 7). The presets' glares follow the rule too.
- 2027-01-02 - Fuller page, 8: the dark menu's card tint is 86%, not 82 (Claude) - over the RoomMate screenshot gray text had 4.40:1.
- 2027-01-02 - Fuller page, 10: the gap between sections is two thirds of what it was, from 1024 px (Aarush).
- 2027-01-02 - Fuller page, 11: entrances take 0.5 s and start 3% up or 80 ms after a stop; waiting titles and cards dim less (Aarush).
- 2027-01-02 - Light mode: a light theme on cream, and the end of "A cream light theme comes later. Don't build it" (Aarush) - its colors are his, in
  the light block of `tokens.css`. The dark colors stay locked as they are, and any new color needs a value in both.
- 2027-01-02 - Light mode: the grid is cream on cream, with no washes and no color in the pointer's glow (Aarush).
- 2027-01-02 - Light mode: the device's setting decides until the switch is used, and choosing what the device has clears the choice (Aarush).
- 2027-01-02 - Light mode: project cards get their light colors at build time from the same picks in Pages CMS (Aarush) - nothing to pick twice.
- 2027-01-02 - Light mode: a theme change is one cross-fade of the whole page (Aarush); at once under reduced motion.
- 2027-01-02 - Light mode: a click during that cross-fade ends it and still counts (Claude) - browsers send such clicks to the page itself, so fast
  clicks on the switch, or a link clicked right after it, did nothing.
- 2027-01-01 - Education card photo: the Rotunda goes behind the education card (Aarush) - his exception to the locked content. The photo is Todd
  Vance's from Wikimedia Commons (Claude): front on, at dusk, dark at the edges, openly licensed. Aarush's example was the fallback.
- 2027-01-01 - Education card photo: desktop and phone have separate crops (Claude) - the card is 5:1 on one and nearly square on the other, and no
  single crop shows the whole building in both.
- 2027-01-01 - Education card photo: the crop is one line of text, not ten number fields (Claude) - Pages CMS's hosted app has no crop field and
  can't take values from an embedded page, so the result has to be one copy and paste.
- 2027-01-01 - Education card photo: a dark halo around the letters instead of a much darker photo or brighter text (Claude) - the text colors are
  locked, and the photo stays visible.
- 2027-01-01 - Tilting project cards: the featured cards take four poses as they scroll (Aarush; angles, fades, spring and code are his) -
  scrolling through the projects should feel playful. His exception to the locked card interactions: the lean has its own wrapper and never
  touches the card's transforms. Cards are 32 px apart (24), and still 24 side by side.
- 2027-01-01 - Tilting project cards, after the PR: entrances start at 8% of the screen instead of 20%, and 150 ms after a stop instead of 250
  (Aarush: the fade's length is good, it came slightly too late; the numbers are Claude's).
- 2027-01-01 - Tilting project cards: the fade moves as a registered number the glass and content inherit, not as a transition of their
  opacity (Claude) - Chrome starts no transition on a property the pinned sections' animation holds, so the fade jumped in one frame.
- 2027-01-01 - Tilting project cards: a card measures its hover boxes as if it were straight (Claude) - measured while leaning, the tilt was up to
  0.5° off.
- 2027-01-01 - Tilting project cards: a mouse move is told by its position, not `movementX/Y` (Claude) - those were 0 in the WebKit tests, and the
  card stayed tilted under the pointer.
- 2027-01-01 - Tilting project cards: the page's own scroll to a focused link doesn't release the card (Claude) - in WebKit the focused card leaned
  back.
- 2027-01-01 - Tilting project cards: a pose that changes during a card's entrance gets the time the entrance had left (Claude) - starting the fade over
  brought the card to the header still in its entrance, where it skipped its fade.
- 2027-01-01 - Background washes: the page gets faint color at its edges (Aarush) - it breaks up the solid black. Replaces M9c's "no washes":
  those went for contrast and sat behind the content. `--color-bg` stays #000000, and the breathing glow and page grain stay gone. The
  five `--wash` tokens are his exception to the locked colors; they set the strength, and are all the later cream theme has to change.
- 2027-01-01 - Background washes: they don't move (Aarush) - a version that drifted with the scroll added slow frames, and at this strength
  nobody can see it move.
- 2027-01-01 - Background washes: under the cursor glow, a 1 px lit line over a wash's peak takes accent text to 4.04:1 (Aarush: record it) - one
  more of 8.7's hairline exceptions.
- 2027-01-01 - Background washes: the falloff is in the mask, not in the color's gradient (Claude) - same shape and strength; the gradient
  version showed rings in Firefox when brightened.
- 2027-01-01 - Background washes: below 1024 the pools sit at least 7.5rem outside the page, not 16% alone (Claude) - their size stops shrinking
  at 750 px, so a phone got twice a tablet's strength and the pinned titles' strip showed its edge.
- 2027-01-01 - Phone layout: no Resume button in the phone header (Aarush) - the hero, the open menu and Contact have it, and the full name
  fits at 320 without it, so the initials are gone. Replaces "Resume stays visible outside the menu".
- 2027-01-01 - Phone layout: buttons are as wide as their text, never full width (Aarush) - replaces M9's filled rows; `fill` is gone from
  CopyEmailButton.
- 2027-01-01 - Phone layout: below 640 the roles are one open list, a line in the section's color fading out between them (Aarush) - the
  words, their source order and everything from 640 stay.
- 2027-01-01 - Phone layout: education keeps its card on phones (Aarush, after the PR) - in the open list it read as one more job.
- 2027-01-01 - Phone layout: on phones the card leads with the degree, with the school beside its logo and one course a line under it (Aarush asked
  for easier to read and still unlike the jobs; the layout is Claude's) - school first repeated the UVA job's header right above it, and chips
  looked like the tech tags, which are buttons. From 640 it's unchanged.
- 2027-01-01 - Phone layout: the degree is "Bachelor's in Computer Science", with a capital S (Aarush).
- 2027-01-01 - Phone layout: All projects and /projects show a small image beside the title below 640 (Aarush) - a shorter, easier list. The
  home page's featured cards keep their large image.
- 2027-01-01 - Phone layout: below 768 a card's links count their touch height as the space around them (Aarush) - even spacing inside cards.
- 2027-01-01 - Phone layout: the menu unrolls from the header and rolls back up, and the bars fold into the X, all on `--ease-drawer` and as two states
  of the same transitions (Aarush) - replaces the fade and M11's fade-first workaround for WebKit; the ease-in close started slowly.
- 2027-01-01 - Phone layout: the menu's panel is solid black, not glass (Aarush) - blurring the whole screen while it moves cost frames on
  slow phones, and it hardly showed.
- 2027-01-01 - Phone layout: the project cards' hover animations don't have to run on phones (Aarush) - nothing changed on desktop.
- 2027-01-01 - Phone layout: below 768 a tag's 44 px touch area reaches 18 px above the tag and 4 below, not 11 and 11 (Claude) - with the links now
  4 px under the tags, it covered the top 7.5 px of GitHub and Live demo.
- 2027-01-01 - Phone layout: wrapped rows of tech tiles are 12 px apart up to 767, not 639 (Claude) - at 640-767 their touch areas
  overlapped by 2.5 px, before this milestone too.
- 2027-01-01 - Phone layout: /projects' image `sizes` end in 112px too, not only the menu's (Claude) - its cards are compact as well, and a 3x phone
  would have fetched the 1080 px file for a 112 px image.
- 2027-01-01 - Phone layout: below 768 a card's link note is as tall as a link (Claude) - on a row of its own it would have ended 4 px from
  the card's edge.
- 2027-01-01 - Hero name: 80 px from 1024 and 85.6 from 1072 (Aarush; 81.6, and 85.6 from 1056, in Hero layout) - a visible scrollbar
  (Windows) narrows the column by 15 px, and the name ran up to 10 px past its edge.
- 2027-01-01 - Hero layout: the hero uses the same two columns as the sections below it, and the location moves beside the role line
  (Aarush) - replaces polish 1's photo and name row, with the location under the name.
- 2027-01-01 - Hero layout: the name is 81.6 px from 1024 and 85.6 from 1056 (Aarush), his one exception to the locked font sizes, hero only -
  fitted to "Aarush Penmetsa" in Manrope at a 704 px column; refit it if the name, font or column changes.
- 2027-01-01 - Hero layout: the button row stays packed to the left (Aarush) - the email pill's box holds its hover growth, so a spread
  row would stop short of the edge and break the 24 px spacing.
- 2027-01-01 - Hero layout: from 1024 the photo has `height: 0; min-height: 100%`, not `height: 100%` (Claude) - a real photo's own 280 px
  pushed the text rows 24 px apart; the square placeholder hid it.
- 2027-01-01 - Eased wheel scrolling: Lenis is back, for the wheel only (Aarush) - replaces M1's decision to drop it, which was about it
  taking over all scrolling. The one new package is lenis (1.3.32).
- 2027-01-01 - Eased wheel scrolling: `LERP` is 0.16 (Aarush, after trying 0.13: tighter): 95% of a wheel turn in about
  0.32 s.
- 2027-01-01 - Eased wheel scrolling: a scroll goes 0.6 of the browser's distance (Aarush: a soft one went too far; the 0.6 is Claude's) -
  `DISTANCE`.
- 2027-01-01 - Eased wheel scrolling: sideways swipes stay native, and Tab and a press on the scrollbar end a glide too (Claude) - Lenis
  cancelled the swipes, and a glide left the focused control off screen and ignored the scrollbar.
- 2027-01-01 - Eased wheel scrolling: closing the menu or the overlay has Lenis measure the page again (Claude) - a wheel turn within
  250 ms of closing glided to the top of the page.
- 2027-01-01 - Eased wheel scrolling: the `import()` is in a one-line inline script (Claude) - Astro doesn't inline a component script that
  has one, and that would delay the first paint on phones too.
- 2026-12-31 - Smooth entrances: one fade and rise for every piece, slower and later, so each is seen; no scale, letter-spacing or
  masks (Aarush) - replaces polish 2i's masked heading lines, letter-spacing, tile and circle pops and the timeline rule's
  draw. The calendar keeps its column wipe.
- 2026-12-31 - Smooth entrances: a fast scroll or a jump skips nothing; everything passed plays its full entrance at once (Aarush) -
  replaces polish/motion-skim's start below the screen and its skipping. `qa/motion-skim` is retired.
- 2026-12-31 - Smooth entrances: fonts are `block` and the page waits for them, 3 seconds at most (Aarush) - replaces polish 2b2's
  `optional`, which left some first visits in Arial. Font files are cached for a year: a changed file needs a new name.
- 2026-12-31 - Smooth entrances: All projects closes upwards like a blind, a gradient blur on its bottom edge taking in the cards as they
  drift up slowly; it starts a little slow and speeds up, without snapping (Aarush) - replaces polish 2f's fade, and a shrink into the X and
  a quicker blind over the whole screen tried on the way.
- 2026-12-31 - Smooth entrances: only the projects leave; the title bar turns into the page's header, the X first and then the title into
  the name (Aarush). The filter gives way to the links, Resume and the menu button (Claude's reading of "the entire title").
- 2026-12-31 - Smooth entrances: opening All projects plays the title bar's close backwards, so the page's header turns into it; the body's
  entrance stays as it was (Aarush). It takes 312 ms, the close 546 (Aarush: quicker).
- 2026-12-31 - Smooth entrances: the menu's frost and projects come in slightly slower, 420 ms for the fade and 546 for the rise (Aarush);
  the title bar keeps its 312.
- 2026-12-31 - Smooth entrances: the blur's height is a quarter of the screen for the whole close (Claude's reading of "from the bottom to halfway to
  the middle"), and it doesn't shrink with the menu.
- 2026-12-31 - Smooth entrances: the X's press before a close shows for 60 ms, not 90 (Aarush: a lot quicker).
- 2026-12-31 - Smooth entrances: the heading is "Tech Stack", with a capital S (Aarush), an exception to the locked content.
- 2026-12-31 - Smooth entrances: the accent line under each title keeps having no entrance (Aarush).
- 2026-12-31 - Smooth entrances: the menu's first cards rise in as designed in M9e (Aarush) - the rise wasn't playing in any browser.
- 2026-12-31 - Smooth entrances: a piece gets the pinned sections' leaving fade only once it has played, and never while it's
  halfway under the header (Claude) - both move the same opacity, and Chrome skipped the entrance altogether.
- 2026-12-31 - Smooth entrances: the hero intro waits for the page's first frame as well as the fonts (Claude) - WebKit's first
  paint took part of it.
- 2026-12-31 - Smooth entrances, All projects close (Claude): the fallback timer waits for a close that started late, and scroll anchoring is off in
  the menu, since it nudged a scrolled list as the X was pressed.

- 2026-12-30 - Pinned sections: titles pin from 640 px of height, in their own column from 1024 px and as a row under the header
  below; position: sticky and scroll-driven animations, no script (Aarush's CSS and values). Experience never starts dimmed,
  Activity never fades out (Aarush).
- 2026-12-30 - Pinned sections: DESIGN.md section 8.52, not 8.49 as briefed - 8.49 to 8.51 were taken.
- 2026-12-30 - Pinned sections: fading content also gets its fade added back over the page's last 112 px (Claude) - at 1440 x 900 the
  page ended with Activity's calendar at 45%.
- 2026-12-30 - Pinned sections: on screens 1088 px tall or more the title before the last doesn't fade, past 1792 none does; the next
  pushes it away (Claude) - Tech stack's title ended the page half faded there. Reduced motion looks the same.
- 2026-12-30 - Pinned sections: a title is never taller than two heading lines and the line; a longer heading shortens the
  line (Claude) - so any heading is gone before it unpins, with one fade distance.
- 2026-12-30 - Pinned sections: below 1024 the row's padding is cancelled by its margins, where the brief's CSS added 24 px a section
  (Claude) - a small phone whose toolbar crosses 640 px mid-scroll would have shifted the page, and the spacing stays as it was.
- 2026-12-30 - Pinned sections: Firefox's scroll lock keeps the body unpinned (Claude) - sticky stops inside a fixed body there, so
  titles (and, before this, the header) left the screen when the overlay opened.

- 2026-12-30 - Technology filter: a checklist and chips replace the "<Tech> first" pill (polish 2e) and tech-order.ts
  (Aarush). No filter: his own order (allOrder), all in color.
- 2026-12-30 - Technology filter: a project matches when it uses any of the chosen technologies; matches come first in
  color and the rest stay, slightly greyed, rather than hiding (Aarush).
- 2026-12-30 - Technology filter: the button is hidden while there are chips and comes back with the last one gone; the X
  closes the menu and resets the filter (Aarush). While a filter is on, tags don't choose.
- 2026-12-30 - Technology filter: from the fourth chip the row keeps its width, the fourth fades out halfway before the X
  and the row scrolls sideways (Aarush). On phones the filter has its own row under the title (Aarush).
- 2026-12-30 - Technology filter: the menu's cards lose their own blur, since the page behind is blurred already
  (Aarush).
- 2026-12-30 - Technology filter: the menu's cards are slightly darker, with the frosted glass kept (Aarush) - black at
  65% under the sheen, the lightest step tried that keeps every text color at 4.5:1 on a card in color (Claude's value).
- 2026-12-30 - Technology filter: new visible words "Filter by tech", "Clear all" and "Done" (Aarush), the exception to
  the locked content.
- 2026-12-30 - Technology filter, fixes to the first version found in testing (Claude): cards carry their build order, so
  clearing a shared link's filter brings back allOrder; chips no longer jump when ticked quickly; Safari fades the
  cards it moves; the first paint has the chips in place; keyboard focus clears the row's fades and the bar; a
  press on the empty part of the filter's row closes the checklist; `Intl.ListFormat` replaced by a join.

- 2026-12-30 - Projects section: two columns like the other sections, the featured projects stacked as landscape cards you
  scroll through (Aarush) - replaces polish 2e's grid that always shows four. Featured projects only, four at most;
  the first ones in All projects order when none is featured.
- 2026-12-30 - Projects section: clicking a technology opens All projects with it chosen, and closing it leaves the page
  exactly where it was (Aarush) - replaces polish 2e's "<Tech> first" in the grid and the one choice shared by the
  grid and the menu. "View all projects" always opens every project.
- 2026-12-30 - Projects section: the menu moves the page to "View all projects" only for a visitor who landed on its URL
  (Aarush). Old `#projects?tech=` links open the menu.
- 2026-12-30 - Projects section: the image zoom starts with the card and follows its tilt, in and back (Aarush) - it
  waited 120 ms and then jumped. His exception to the locked card interactions; its size and every other effect stay.
- 2026-12-30 - Projects section: without JavaScript every tech tile links to /projects/ (Aarush).
- 2026-12-30 - Projects section: inside the menu the pill and the "<Tech> first" order stay until the next milestone
  replaces both (Aarush).
- 2026-12-30 - Projects section: the generated order CSS sits before the menu in the HTML - after it, Firefox painted a
  shared link's first frame in the usual order (Claude's fix).
- 2026-12-30 - Projects section: going Back from a menu that was reloaded while open keeps the page's own place, since the
  page had opened it (Claude's reading of "never move the page").
- 2026-12-29 - Wide layout: content, colors, fonts, hero content and card interactions are locked for the scroll
  redesign (Aarush) - the redesign changes layout and scrolling only; every color stays a token so a cream light
  theme can come later by changing tokens alone.
- 2026-12-29 - Wide layout: the scroll progress bar is removed (Aarush); `--gradient-brand` stays for the favicon and
  the OG image.
- 2026-12-29 - Wide layout: the column goes from 768 to 1056 px (Aarush), reversing site 1's `max-w-3xl`.
- 2026-12-29 - Wide layout: /projects uses a 24 px gap and 492 px cards; the overlay keeps three 352 px columns
  (Aarush).
- 2026-12-29 - Wide layout: the home Projects section keeps its layout and its 352 px image `sizes` until the next
  milestone, so its images may look soft meanwhile (Aarush).
- 2026-12-29 - Wide layout: project images get a solid accent frame, 3 px and 4 from 640, at rest too (Aarush), from the
  existing `accent` field.
- 2026-12-29 - Wide layout: four sections put a 15rem title column beside their content from 1024, 4rem apart; Projects
  waits for the next milestone (Aarush).
- 2026-12-29 - Wide layout: the calendar's smallest column gap goes from 3 to 2 px - beside the title at 1024 it has
  672 px and 53 weeks at 3 px need 686 (Claude's fix, to keep the graph flush).
- 2026-10-21 - Search data: `image` is left out whenever the photo is an SVG, not only the placeholder file -
  a real photo is a PNG, JPG or WebP (the Hero already treats an SVG as the placeholder), and the URL is a
  512 px JPG made by the build, since the original upload isn't always emitted.
- 2026-10-21 - Search data: `worksFor` is the first visible role with "Current role" on, in timeline order;
  `knowsAbout` is the chips the Tech stack shows (visible technologies in visible groups), even when the
  Tech stack section is hidden. getTechGroups() is now loaded once per build so this doesn't redo the logos.
- 2026-10-21 - Activity gap: read "reduce the horizontal gap … keep the horizontal gap the same" as the vertical
  gap between the tiles and the text row (keeping the 40 px between the total and View profile); the space was
  the key's own row, so from 768 the key moved onto the text row.
- 2026-10-21 - Motion skim: durations and pace stay (the brief keeps every kind's look), so at normal speed a
  group lands within ~250 ms only for blocks, cards, eyebrows and tiles; headings take 630 ms (their lines
  rise over `--reveal-slow` at pace 1.5) and fade-slow ~450. Skims and jumps skip them, so readers moving fast
  never wait.
- 2026-10-21 - Motion skim: the stagger cap is applied per observer callback (the pieces of a section arriving
  together); a tall section scrolled slowly arrives in several such groups, each capped.
- 2026-10-21 - Activity: the key moved under the graph at every width (not only phones); from 768 the link sits
  beside the total, placed by a grid so the reading order stays total, Updated, link everywhere.
- 2026-10-21 - Elements: the GPA and honors are their own line after the date, not on the date's line - from
  640 px the date is on the title row's right, and the extra text widened that column so the degree wrapped onto
  two lines at 1440. Below 640 the line sits right under the date, as asked.
- 2026-10-21 - Elements: the wordmark is sized from a build-time table of the font's advance widths and a container
  query unit, not a script - no client JS, no resize work, and the size is right before fonts load (the table
  takes the wider of Manrope and its fallback per character).
- 2026-10-21 - Elements: in the mobile menu Resume and the email join the stagger too, not only the new icons - a
  row where two items rise and two sit still looked broken. Added `labels="never"` to SocialLink/FillLink for icon
  squares at every width (the menu shows up to 767 px; `sm` would show labels from 640).
- 2026-10-21 - Project card follow-ups (Aarush): the overlay and "View all projects" stay whatever the project
  count; metrics warn over 60 characters (two lines accepted); short tags get a 36 px chip on touch rather than
  a narrower area. These replace the 40-character limit and the narrow-tag exception below.
- 2026-10-21 - Project cards v2: the metric limit is 40 characters, not the brief's 48 - `small` text runs ~7 px a
  character and the column beside the icon is 290 px, so 48-character metrics measured 334-349 px and wrapped in
  Chrome and WebKit (qa/project-cards-v2/metric-width.mjs). 40 keeps the goal (one line in a 352 px card).
- 2026-10-21 - Project cards v2: with three phones the Image is the middle (front) one, the More images either side;
  with two, the Image comes first. The extra screens get empty alt text: the Image alt describes the set (CMS says so).
- 2026-10-21 - Project cards v2: on coarse pointers wrapped tag rows are 22 px apart (8 px otherwise), so the 44 px
  areas of two rows meet without overlapping. Single-row tags (every card today) look the same.
- 2026-10-21 - Project cards v2: across, a tag's area is the chip plus half the gap a side (never overlapping), so
  a tag narrower than 36 px (a one- or two-letter name like C or Go) gets under 44 px of width on touch. Every tag
  on the cards today is 51 px or wider.
- 2026-10-21 - Project cards v2: the link note kept its `text-subtle` color (the "muted text" of the brief read as
  the style, not the `text-muted` token), so it stays a tier under the links.
- 2026-10-21 - Project cards v2: the phone's height is set from its width (not `aspect-ratio`): WebKit let the
  screenshot stretch an aspect-ratio box to 191.5 px instead of 182.
- 2026-10-21 - Education entrance: the light is SVG dashes (`pathLength` 100, `stroke-dashoffset`), not a turning
  conic wedge or `offset-path` - a dash moves at an even pace along any rounded rect in both engines and takes
  the ring's own gradient for its color; `offset-path: inset()` support in Safari wasn't certain.
- 2026-10-21 - Color system: the warm muted gray is `#d2d2c8` (chroma .014) of the hexes at `#d1d1d1`'s OKLCH lightness
  and the cream's hue (h 107); it's the closest in lightness (.8610 vs .8607) with chroma mid-range of .010-.015.
- 2026-10-21 - Color system: "the -out timing" for the education ring is `--dur-base-out` on `--ease-in-out`, the pair
  the project cards and the `--io-*` controls use on the way back.
- 2026-10-21 - Color system: the education tile's resting edge is a real 1 px `border-border-card` border (the ring's
  `::before` already sat over its transparent border), so the ring cross-fades over it by opacity alone; the glint
  only shows with the ring, so at rest the tile matches a project card's edge exactly.
- 2026-10-21 - Card text tiers: metrics went dimmer (`text-subtle`), not brighter - in cream they were the card's
  loudest text and its longest lines, which made it read wordier; dimmer, the summary leads and the accent icons
  still mark each result (compared side by side, `qa/card-text/variants.png`).
- 2026-10-21 - Rhythm: a visual gap counts any drawn edge (card and tile outlines, chips, the footer rule), not only
  edges at 3:1 - Aarush's pick; with faint edges looked through, the education tile's padding counts as gap and one
  section token can't make every boundary equal (`measure.mjs` keeps STRICT=1 for the other rule).
- 2026-10-21 - Rhythm: the name keeps the 36 → 52 px clamp and wraps below ~467 px, instead of staying on one line
  from 410 (Aarush's pick): at 410 the clamp's 36 px name is 288 px wide and only 238 px fit beside the photo.
- 2026-10-21 - Rhythm: below 368 px the hero photo is 96 px (124 above) - at 320 the name's "Penmetsa" at 36 px
  didn't fit beside a 124 px photo and the page scrolled sideways; a width-tuned font size would break when the
  name changes in Pages CMS.
- 2026-10-21 - Rhythm: in Let's talk from 768 the email pill is 48 px from Resume at rest with a mouse, 24 once grown -
  its box holds its grown size (nothing moves on hover), so a 24 px resting gap would mean the grown pill touching Resume.
- 2026-10-21 - Rhythm: Activity spreads its weeks across the column rather than growing the days; at 640-767 26 weeks
  spread ~16 px apart (a wider view there would need another week count in the GitHub data: left for later).
- 2026-10-10 - CMS drafts: CMS saves batch on a `drafts` branch that Vercel skips, and one Publish workflow sends them
  to main. Saving straight to main made one production deploy per save (15 in ten minutes on 2026-10-10), and Vercel
  started refusing them. Pages CMS is hosted (app.pagescms.org), so its Save button can't be changed and no in-tab
  buffer or close-tab warning can be added; that would need a self-hosted fork (Aarush's pick: the drafts branch).
  Every save is already on GitHub, so nothing is lost when the tab closes, and no popup is needed.
- 2026-10-10 - CMS drafts: Publish is a Pages CMS action (`actions` in .pages.yml), not only a GitHub Actions run:
  going to GitHub for every publish was needless friction (Aarush). It dispatches on `ref: main` so it runs the
  reviewed workflow whichever branch is open, and `cancelable: false` so a half-run can't leave main pushed and
  drafts behind. The `payload` input Pages CMS sends is optional, so the GitHub Run workflow button still works.
- 2026-10-10 - CMS drafts: Publish builds before pushing (Node 22, `npm ci`, `npm run build`, about a minute) so a
  content error fails the run in Pages CMS instead of a Vercel deployment. No GITHUB_TOKEN reaches that build, so
  it uses the GitHub seed; Vercel fetches fresh data when it builds main. Saves on drafts aren't built one by one
  (the repo is private, so Actions minutes count).
- 2026-10-10 - CMS drafts: Publish fast-forwards (or merges) and never force-pushes; main stays linear because sync
  keeps drafts on top of main. A push to drafts by Publish uses the workflow token, which doesn't start Sync, so
  the two can't loop. Both share a `drafts` concurrency group.
- 2026-10-10 - Fix: collections drop `filename.field: create`, so Pages CMS names a new entry's file on save from
  the filled-in form. With the box, Pages CMS prefilled it once from the still-empty form (`.yml`, or `-.yml` for
  Experience) and saved that, so a new technology failed with `Invalid extension ""`. The box only let you type the
  ID by hand; the generated names match the existing files (`spring-boot.yml`), and taken names get `-1`.
- 2026-10-10 - Polish 2n: a group is a file referenced by its file name (`frameworks.yml`), as technologies are -
  renaming a group's Name changes no reference, and Tech groups can't rename files (`operations: { rename: false }`).
- 2026-10-10 - Polish 2n: FastAPI, Spring Boot, PyTorch and PostgreSQL got new orders (Aarush's pick) - merging four
  categories into three made the old numbers tie, and ties by name would have read FastAPI, PyTorch, React, Astro, ...
- 2026-10-10 - Polish 2n: a technology's Group is required, with no default - the old select defaulted to Tools, but
  groups can now be deleted, and a default pointing at a deleted file would fail every new technology's build.
- 2026-10-10 - Polish 2n: the group headings' ids come from the file name (`stack-developer-tools`) - a name gives an
  id with a space ("Developer Tools", which breaks `aria-labelledby`) and repeats when two groups share a name.
- 2026-10-10 - Polish 2n: the guards live in cms:check (prebuild), so the note and the warning show in Vercel's build
  log and a missing group stops the build before Astro runs; lib/tech.ts throws the same message for `npm run dev`
  (Astro's reference() doesn't check that the entry exists).
- 2026-10-10 - Polish 2n: the CMS test wrote each save the way Pages CMS writes it (qa/polish-2n/cms-save.mjs, from
  M11's) on a scratch branch, as in M11 - the CMS UI needs Aarush's GitHub sign-in ("whatever is best"). Not seen in
  the UI: how the Technologies list shows the group column and a reference to a deleted group (Open questions).
- 2026-10-10 - Polish 2n: CLAUDE.md's code layout lines follow the change (tech-categories.ts gone, tech-groups/
  added) - Aarush's OK.
- 2026-10-10 - Polish 2m: the phone spacing applies below 640 only (Aarush's scope), so 640-767 keeps the 40 px
  section gap and the tighter inner spacing - "no visual change at 768 and up", and 640-767 wasn't asked for.
- 2026-10-10 - Polish 2m: Experience and Projects keep their 0 / 16 px heading block on phones; only the four
  crowded sections get 4 / 24 (Aarush OK'd the audit's default).
- 2026-10-10 - Polish 2m: the page edges move to a new `--space-edge` token (the section gap's old values) instead
  of growing with the gap - the hero would have moved 16 px down on phones, and the 404 and the overlay aren't
  gaps between sections.
- 2026-10-10 - Polish 2m: the scroll-spy code is unchanged (40% line, 24 px buffer on the sections' tops). With
  16 px more top padding it switches 16 px of scroll earlier relative to the eyebrow, still inside the gap
  between sections.
- 2026-10-10 - Polish 2l: the footer lines are centered by `text-center` on their block, not by an offset or
  by changing the column - the column and the paragraphs' boxes were already centered (0 px off) and the
  scrollbar gutter only applies under the scroll lock; only the text's alignment inside the box was off.
- 2026-10-10 - Polish 2l: the credits paragraph drops `text-pretty` for the block's inherited `text-wrap:
  balance` (the brief: balanced lines on narrow screens). It wraps at the same word and into the same two
  lines as before, so no height changes.
- 2026-10-10 - Polish 2l round 3: the footer's credits line is removed (Aarush's call; it was his M8 call to add
  it, and M11's fresh-eyes review read it as a template hint). Removed by emptying Settings' footer credits, not
  the field or the code: the CMS keeps the option, as `Leave empty to hide it` already promised.
- 2026-10-10 - Polish 2l round 3: the phone wordmark is 80 px (`display` 70 -> 80 below 768; site 1's was 70) -
  "slightly bigger" (+14%), and 80 is the largest round size whose word fits the 288 px column at 320 (84 would
  overflow and lose its centering). The `display` token is the wordmark's alone, so nothing else changes.
- 2026-10-10 - Polish 2l round 2: the "Aarush" wordmark is centered too (Aarush's call, after round 1 left it on
  the left). Centered by its text box, with no optical nudge for the 2.5 px the cropped "A" leaves on the
  left: the word comes from Settings, so a correction fitted to these letters would be wrong for another name.
- 2026-10-09 - M11: QA screenshots are WebKit (Playwright 26.6), the Safari check M1 deferred, with Chromium as
  the cross-check; full pages are captured after a scripted scroll so the first-scroll entrances have played.
  The Playwright CLI's cold `--full-page` capture (taken as asked) shows sections past the first screen still
  waiting for their entrance: expected, since nothing scrolls; a visitor never sees that.
- 2026-10-09 - M11: polish 2f's `lastInput`/`focusWith` moved into Base.astro's head script (`window.lastInput()`,
  `window.focusWith()`), shared by the overlay and the menu without an import (an import shared by two component
  scripts becomes an external file and costs FCP, 8.12).
- 2026-10-09 - M11: project tags get 30 px hit areas with a mouse and 44 on touch, not 44 everywhere - with a
  fine pointer 44 would reach into the metrics above; on touch the row's free 16 px above and below takes it,
  and each chip's own box stays on top so wrapped rows never steal a tap.
- 2026-10-09 - M11: fresh-eyes fixes that change copy: "All repos on GitHub" (was "View all repos"; M4's
  wording) and " · last 26 weeks shown" after the phone calendar's Updated date (22 below 368 px).
- 2026-10-09 - M11: a card's missing-link note now sits above its links (it was under them) so link rows line
  up across a row; DESIGN.md 4.4 only said "pinned to the card bottom".
- 2026-10-09 - M11: in browsers without an `overlay` transition (WebKit 26) the menu's X and Esc fade it out
  first and close it after `--dur-base-out`; Chrome keeps the CSS fade. Menu links still close at once, since
  the page scrolls to the section (a delayed close would scroll a locked page).
- 2026-10-09 - M11: the menu `<dialog>` is `tabindex="-1"` - WebKit made it a Tab stop (a ring around the
  whole screen); Chrome didn't.
- 2026-10-09 - M11: internal links to /projects end in a slash (`/projects/`), matching its canonical and
  sitemap entry; both forms serve 200 on Vercel.
- 2026-10-09 - M11: left as they are, from the fresh-eyes review (past decisions; Open questions): the ↗ on
  mobile tech chips, the footer's design credits, the cropped wordmark, no "seeking an internship" line, no
  Contact in the nav, "Software Engineer" as the title.
- 2026-10-09 - M11: the CMS test wrote each save with Pages CMS's own serialization (qa/m11/cms-edit.mjs, from
  M10b's round trip) instead of the CMS UI, which needs Aarush's GitHub sign-in; it was pushed to a scratch
  branch so Vercel built it, then deleted. Its preview deployment stays in Vercel's list.
- 2026-10-09 - M11: Lighthouse numbers come from the local production build (`astro preview`) - Vercel previews
  send `x-robots-tag: noindex`, which would sink SEO there.
- 2026-10-09 - M11: unblurred bands behind the open menu in Playwright's bundled Chromium are its headless
  shell's compositor: system Chrome blurs evenly and WebKit's video frames show the header and menu blurred.
- 2026-10-09 - M11: `qa/polish-2d/break-9e.mjs` fails 33 cases in Chrome and 31 in WebKit, the same cases on
  main (expectations from before polish 2e and 2i: a grid of five, no inline entrance styles); no page errors.
- 2026-10-09 - M11: the cursor glow's lit lines are "strong" (decided after 9c, folded into M11 by Aarush):
  pink / purple / blue / cyan 21 / 19.8 / 18.6 / 12.9% (bold was 16.8 / 14.5 / 13.9 / 9.3), soft fill and
  balance unchanged. Solved for 4.5:1 for every text color on a lit pixel, with the OKLCH mixes between
  neighbors sampled (a purple-blue mix is lighter than either end) and then checked on rendered pixels: the
  exact solve (22.4 / 21.2 / 19.9 / 13.9) measured 4.44 in Chromium, which draws about a level brighter,
  so the alphas went two small steps down until Chromium read 4.52, Chrome 4.54 and WebKit 4.59
  (DESIGN.md 8.6, 8.7). Project colors kept every hex; stress p95 17 ms with no long tasks; the overlay
  break tests match main case for case in both engines.
- 2026-10-09 - Polish 2k: the card outline is `#2e2e2e`, opaque - the level the old outline already had on
  its unlit sides and the M9c border's (42-47), so the card doesn't read dimmer; opaque so the sheen and the
  blur behind can't tint it unevenly. The neighbouring card's drop shadow still darkens a left-column card's
  right edge by 2 levels (46 to 44) from 768 up; kept, since the shadow stays and the dip was there before.
- 2026-10-09 - Polish 2j: no new hover effects on things that can't be clicked (Aarush's pick) - the hero
  photo's ring, the location pin's hop, the experience entries, the experience tags and the education
  tile's 180° gradient turn were dropped: a hover would say they're clickable (4.5's rule), and they can't
  take keyboard focus without fake tab stops.
- 2026-10-09 - Polish 2j: the header name gets the "AP monogram" effect at every width (the monogram only
  shows below 360 px). Round 2 (Aarush: the letters looked too cramped; keep the original spacing): the
  letters-easing-apart effect (inline-block letters with their kerning put back by a script) is gone and the
  name is plain text again. Round 3 (Aarush): no fill wipe either; the color fades to purple as the text
  shrinks to .96, and a click bounces its size like a damped spring (630 ms, ~.94 → ~1.02 → rest), separate
  from the scroll to the top.
- 2026-10-09 - Polish 2j: clicking the header name scrolls to the top every time (Aarush: half the time it
  didn't) - in WebKit a second click on `#top` (or any link to the fragment already in the URL) fired
  popstate on the same entry and the Back/Forward restore scrolled back; popstate during a click is now
  ignored.
- 2026-10-09 - Polish 2j: the experience entries' tech tags are gone, the project cards keep theirs (Aarush's
  call). Roles keep their Technologies field in the CMS, marked "not shown on the page", so the data and its
  reference checks stay and the tags can come back with one line (ExperienceEntry).
- 2026-10-09 - Polish 2j: contribution days grow to 1.2, not under 1.06 - at 1.06 a 10 px day grows 0.6 px,
  which doesn't show; 1.2 is 12 px and still clear of its neighbors (Aarush: "whatever is best").
- 2026-10-09 - Polish 2j: the calendar's tooltip now fades in and settles 2 px, reversing M7's "instant"
  (Aarush's pick).
- 2026-10-09 - Polish 2j: the Let's talk underline is the text color (Aarush: "no underline color").
- 2026-10-09 - Polish 2j: the menu's items already rose in one after another (M9), so only the numbers'
  slide is new; the "View profile" arrow already bounced (2h) and is a SocialLink, which stays as it was.
- 2026-10-09 - Polish 2i follow-up 2: entrances at 1.5x (was 1.3), on `--ease-entrance`
  `cubic-bezier(0.45, 0, 0.2, 1)`, starting 12% above the bottom edge (was 5% below) - Aarush could barely
  see them while scrolling. `--ease-out` put half the move in the first 10% of the time; the new curve
  eases in, runs and lands slowly, with opacity still on `--ease-out` so a piece appears, then moves. The
  page's last pieces, which can't reach the line, play once 95% on screen.
- 2026-10-09 - Polish 2i follow-up: the entrances run at 1.3x the motion tokens (`--reveal-pace`) - Aarush
  asked for them slightly slower so they're easier to see. One factor on durations, staggers and starts
  keeps the choreography's shape; 1.3 is the system's in/out ratio. Sequences now end at 700-940 ms (the
  brief's "about 700" was for the 1x pace). Hovers and the hero intro keep the plain tokens.
- 2026-10-09 - Polish 2i: the eyebrows animate `letter-spacing` (Aarush's pick) - the brief asked for
  it, and transform/opacity can't do it without splitting each eyebrow into letters (a hidden copy for
  screen readers, messy copy-paste). One left-aligned line; a full scroll records no layout shift.
- 2026-10-09 - Polish 2i: entrances play on a reload (Aarush's pick) - 9c skipped reloads because the
  browser restored the scroll; since 2b2 a reload always opens at the top. Back/forward still skips them.
- 2026-10-09 - Polish 2i: new token `--stagger-tile: 30ms` (Aarush's pick) - the brief's 30 ms tile wave
  matched no existing token.
- 2026-10-09 - Polish 2i: the UVA border "sweeps around once" as a light running around the ring (Aarush's
  pick): a conic wedge turning inside the ring's mask, transform only; the ring itself stays.
- 2026-10-09 - Polish 2i: the calendar wipes in by week columns, not square by square along a diagonal
  (Aarush's pick) - the diagonal (built, started frame by frame) pushed a fast 390 px scroll at 4x CPU to
  a 25 ms p95 frame (gate: 20); by columns it's ~17 ms, like main. DESIGN.md 8.39 has the numbers.
- 2026-10-09 - Polish 2i: final stress runs set CDP's throttle to 5 - this machine read 3.1-3.5x at 4
  (under 9c's 3.4x rule); at 5 it measured 3.8-4.3x. Runs at 4 pass too.
- 2026-10-09 - Polish 2i: steps go up to 8 per list (9c's), tiles up to 12 - so a longer list from the CMS
  never drags past ~700 ms; later items share the last step.
- 2026-10-09 - Polish 2h: presses go to .97, not .98 (Aarush's pick) - the brief asked for about .97 and
  for unchanged effects; the deeper press is what makes the spring release visible (it overshoots to
  ~1.003).
- 2026-10-09 - Polish 2h: `--ease-in` only on real exits (Aarush's pick): menu and overlay close, cards
  leaving the grid, the tech pill and the copy hint hiding. Hover-outs and fill drains stay ease-in-out.
- 2026-10-09 - Polish 2h: the press curve lives in a new `press-timing` utility (scale first in the
  transition list) next to `press`, not in `press` itself - Tailwind emits `press` (it sets `scale`)
  before `transition-[...]`, whose default timing would win; `press-timing` sorts after it like `ui-timing`.
- 2026-10-09 - Polish 2h: `--ease-spring` is used on the press release, the email's copy icon and the
  overlay X's turn (Aarush asked for the X after the first PR) - the brief says sparingly; the GitHub
  star twinkle keeps its curve. The X reads `--io-pop` (spring in, ease-in-out back).
- 2026-10-09 - Polish 2h: link arrows rest at 2 px as before but get there on a new `--ease-bounce`
  (peaks 2.25x, ~4.5 px, then back), read through `--io-bounce` (Aarush: a bounce like the X's, a little
  faster, more pronounced; a 3 px rest was tried and was too far out). It's a `linear()` curve of two
  sine halves, not a cubic-bezier: a 2.25x cubic-bezier jumped ~2 px in its first frame and came back at
  a constant speed (Aarush: linear and jagged). Browsers without `linear()` get the spring -
  the spring's 10% overshoot is 0.2 px on an arrow and invisible. On links with a fill the arrow runs at
  0.8x the fill's duration (`--arrow-time`); links without one keep `--dur-fast`. Tried first and
  dropped (Aarush): the arrow at the fill's full duration on the spring (slow at the end), and a 150 ms
  pop delayed to the fill's last moment (reverted).
- 2026-10-09 - Polish 2h: the X's turn and grow moved from `--dur-base` to `--dur-slow` (Aarush: it looked
  linear) and the grow from 1.08 to 1.15 - at 240 ms the spring did 90° in ~90 ms, a snap; the disc, the
  colors and the collapse keep their timing. qa/polish-2f/check.mjs waits longer for the turn.
- 2026-10-09 - Polish 2h: left linear on purpose - the progress bar and featured parallax (scroll time),
  the users dot's fade (8.23), discrete visibility/display/overlay steps, constant WAAPI holds.
- 2026-10-09 - Polish 2g: any hue is allowed for project colors (Aarush's pick) - M9b's "no greens, blues
  or yellow" protected the link and metric colors, but the accent never colors those.
- 2026-10-09 - Polish 2g: 18 presets, not 20: Tangerine and Magenta left out (Aarush's pick) - orange
  `#ff8709` and pink `#ee46d3` already are those colors.
- 2026-10-09 - Polish 2g: shimmer defaults for new projects are Match accent -> Image color 3 (light
  vibrant) (Aarush's pick) - a two-tone sweep taken from the cover.
- 2026-10-09 - Polish 2g: the CMS descriptions give /preview/colors as a URL pattern plus localhost (Aarush's
  pick) - Pages CMS shows descriptions as plain text, and each branch has its own preview URL.
- 2026-10-09 - Polish 2g: the presets file is tokens.css itself; `presetNames()` parses the
  `--color-project-*` names for the schema (via lib/tokens.ts), cms:check (from the file) and the preview
  page - one list, no second copy in TypeScript.
- 2026-10-09 - Polish 2g: "the card background" for 3:1 is the shimmer model's brightest card before the
  glare (`#221c21`: glow through the blur, the sheen's 7% corner, white grain) - stricter than a card at rest
  (`#171715`), and one model for every check.
- 2026-10-09 - Polish 2g: glares for non-preset colors follow the rule the measured glares land on in that
  model (largest 0.5% step keeping the GitHub label at 4.75:1, 7% max): it reproduces violet, pink, orange
  and rose exactly; the five measured tokens stay.
- 2026-10-09 - Polish 2g: Auto and Match accent are lightened without a warning; presets, image colors and
  custom hex warn when changed - a default shouldn't warn on every build, and /preview/colors shows every
  adjustment.
- 2026-10-09 - Polish 2g: image colors are raw in image-colors.json (git-ignored, keyed by path + SHA-1);
  the lightening happens in src/lib/card-colors.ts, which needs the tokens; it also re-extracts a missing or
  stale entry so `npm run dev` works before prebuild has run.
- 2026-10-09 - Polish 2g: a role only picks a cluster covering 1% of the image, and colors 3-5 never repeat
  1-2 - antialiased edges won "light vibrant" in testing, and a duplicate number is a wasted choice.
- 2026-10-09 - Polish 2g: the cover's file comes from the project YAML, not ImageMetadata.fsPath - Astro
  turns SVG covers into components without it.
- 2026-10-09 - Polish 2f: the X's collapse runs at the overlay's close timing (`--dur-base-out`,
  `--ease-in-out`), the press at `--dur-fast`/`--ease-out` - with `--ease-out` the X was gone ~60 ms into
  the collapse, before the bar had faded, which read as "X, then the overlay"; in step it collapses as
  the overlay closes.
- 2026-10-09 - Polish 2f: the press shows for 0.6 × `--dur-fast` (90 ms) before the collapse and the close,
  counted from when the X went down - inside the brief's ~100 ms; a click held that long closes on release.
- 2026-10-09 - Polish 2f: after a pointer open the X is focused again without a ring
  (`focus({ focusVisible: false })`, or polish 2d's `data-quiet-focus`) - WebKit rings every script focus,
  so on an iPhone the X sat turned, accent and on its disc after every tap open ("no hover state left
  behind"). Keyboard opens keep the ring; Chrome already behaved this way.
- 2026-10-09 - Polish 2f: the X's 44 px `border-strong` ring stays, with the frosted disc inside it - the
  brief kept the layout; the ring still turns accent like the menu's X.
- 2026-10-09 - Polish 2f: the backdrop and browser Back close without the press or collapse - the brief
  names the X and the keyboard; the X fades with the bar there.
- 2026-10-09 - Polish 2f: under reduced motion the disc still appears (at once) - a state change, not
  motion (2.8: state changes stay, motion goes).
- 2026-10-09 - Polish 2e: leaving cards fade and sink 16 px (`--dur-base-out`) - Aarush's pick; the brief
  said "the existing View Transitions reflow", but that reflow has been FLIP since M9d (view transitions
  were 50-106 ms tasks), where leaving cards only faded in place.
- 2026-10-09 - Polish 2e: "View all N <Tech> projects" sits under the grid, centered, in the flow - Aarush's
  pick; it shows only with more than four, and what follows glides when it comes and goes.
- 2026-10-09 - Polish 2e: with fewer than four featured projects, the grid fills from `allOrder`; with more,
  the first four by `featuredOrder` - "always exactly 4" applies with no choice too.
- 2026-10-09 - Polish 2e: closing the overlay rewrites the page entry it returns to with the current choice
  (`replaceState`) - the entry before the overlay holds the old choice, and the X must keep the new one.
- 2026-10-09 - Polish 2e: without JS, tiles none of the default four use still link to /projects - a
  `#projects` link can't reorder without JS; with JS every tile filters the grid.
- 2026-10-09 - Polish 2b3 round 2: scroll-driven keyframes write both ends (`from` and `to`) - with only
  `to`, WebKit draws them from the base value wrongly (p², flickering to p as a scroll starts).
- 2026-10-08 - Polish 2b3: the wordmark's reveal is clipped by a wrapper, not the footer - DESIGN.md 4.8
  says the footer doesn't clip its overflow; the wrapper clips only the wordmark's rise at the page bottom.
- 2026-10-08 - Polish 2b3: one scroll lock for the menu and the overlay (body pinned with `position: fixed`,
  exact position back on close), replacing the CSS `overflow: hidden` locks - Aarush's pick (both, not only
  the overlay); it lives in Base.astro's head script as `window.scrollLock` so no script goes external.
- 2026-10-08 - Polish 2b3: scroll positions for in-page Back/Forward are kept by Navigation API entry key in
  memory instead of `replaceState` on scroll stop - no history writes during an iOS gesture; browsers
  without the API keep the old write except after a touch.
- 2026-10-08 - Polish 2b3: the overlay keeps `100dvh` while the body moves to `100svh` - the overlay is fixed
  and the page is locked under it, so the toolbar can't resize it mid-scroll.
- 2026-10-04 - Polish 2d: after closing the overlay, the opener's ring follows the last input (keyboard
  or pointer), and browser Back counts as whatever came last - Back has no input of its own in the
  page; the last input is the best guess of how the visitor is moving.
- 2026-10-01 - Reference captures use Chromium (Playwright MCP + Chrome), not WebKit - the MCP
  defaults to Chrome and the cached WebKit build didn't match; Safari is re-checked in M11.
- 2026-10-01 - (Superseded in M5, see below.) Section order: Header, Hero, Projects, Experience &
  Education, Tech stack, GitHub activity, Contact, Footer - site 1 puts Projects ~1.6 screens
  down; the checklist needs them one scroll away.
- 2026-10-01 - (Superseded by Light mode, 2027-01-02.) Dark only, site 3 palette - site 3 has no light theme; color follows site 3.
- 2026-10-01 - Two site 3 colors adjusted for AA: CTA text is #0e100f (not #ffffe3) on #18a0fb;
  meta text is #9a9a8b (not #454533) - the originals measure 2.77:1 and 1.96:1.
- 2026-10-01 - Fonts: Manrope + Inter (OFL), self-hosted woff2 committed to public/fonts - site 1's
  families; no font package needed.
- 2026-10-01 - Clash Display not used; wordmark set in Manrope 800 - ITF license is free but
  closed-source and not redistributable from a public repo.
- 2026-10-01 - (Lenis came back in Eased wheel scrolling, for the wheel only.) Dropped site 3 effects: Lenis smooth scroll, magnetic buttons, social dock,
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
- 2026-10-01 - (Superseded in M9, see below.) M8: one shared copy-email pill (ui/EmailButton) in the hero and Contact, replacing the
  hero's Email (mailto) button and icon-only copy button - BRIEF #5, Aarush's call. Envelope +
  address; hover or keyboard focus reveals a copy icon; a click copies, shows "Copied!" with a check
  for 2 s and announces "Email address copied" (aria-live). The pill keeps the address's width while
  "Copied!" shows. ui/CopyButton is gone.
- 2026-10-01 - (Superseded in M9: no mailto at all, see below.) M8: mailto is only the fallback - without JS the pill is a mailto link with the same
  look; if the Clipboard API fails the click opens the mail app (the M8 brief's "mailto fallback").
  This replaces M3's prompt() fallback.
- 2026-10-01 - M8: the hero row is Resume, GitHub, LinkedIn, email pill - the pill grows 24 px on
  hover, so it goes last where growing pushes nothing; DOM order = visual order at every width. Below
  640: Resume fills row 1 next to the two icon links, the pill fills row 2. 640-767: the pill gets its
  own row (otherwise hovering it at ~680-700 px would wrap the row under the pointer). >=768: one row.
- 2026-10-01 - (Superseded in M9, see below.) M8: Contact links (LinkedIn, GitHub, Resume) are text + arrow ghost buttons with no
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
- 2026-10-01 - (Done in M9, except the label crossfade: the labels roll instead.) Deferred to M9: active-section nav highlight, header shadow after scroll, menu
  open/close animation, primary-button sweep and :active scale, status/avatar fade-in, copy-email
  pill grow (width) and its label/icon crossfade (M8 swaps them instantly).

- 2026-10-02 - M9: `npx astro check` failed on main (TypeScript 6 rejects Uint8Array<ArrayBufferLike>
  as a Response body in the favicon endpoints); the helpers now return Uint8Array<ArrayBuffer>.
- 2026-10-02 - M9: the nav is Experience, Projects, Stack, Contact (Aarush's call). Activity is gone
  from the header and the menu; #activity stays and nothing else linked to it. (Stack was removed
  too at first, then put back after the preview.)
- 2026-10-02 - M9: timings are DESIGN.md 2.8's tokens, which are site 3's measured values or shortened
  from them (CTA sweep ~380 to 300 ms, reveal ~650-800 to 500 ms, stagger ~65 to 40 ms). Every
  interaction with its duration and easing is in DESIGN.md 3.3.
- 2026-10-02 - M9: CopyEmailButton (ui/, EmailButton renamed and rebuilt) is the one email control:
  hero, Contact, footer and the mobile menu, whose mailto link it replaces. No mailto anywhere; without
  JS it's the address as selectable text. The button's box always holds the grown pill, so neighbors
  never move; it comes last in the hero row and first in Contact (where the room shows as a wider
  gap before Resume at rest).
- 2026-10-02 - M9: the email stroke starts one stagger (40 ms) after the grow; at the same start its
  arc ran ahead of the sliding end for a frame. On leave the end waits 150 ms for the stroke to clear
  it.
- 2026-10-02 - M9: the email envelope is 18 px (other icons 16) so the check reads; "Copied!" stays
  left-aligned in the address's cell (keeps the width). The 1.5 s hold starts after the 500 ms
  in-animation. While copied the pill stays grown and outlined, even on touch.
- 2026-10-02 - M9: if the Clipboard API fails, the address stays visible and selected and a "Press
  Ctrl/Cmd+C" tag slides in above the pill (hiding the address would hide the selection); a keyboard
  copy plays the confirmation. The live region says "Press Ctrl+C or Cmd+C to copy the selected
  address".
- 2026-10-02 - M9: ResumeButton in the header (outline), hero (filled), Contact (outline) and footer
  (filled). Outline pills carry a dark copy of the label revealed by a counter-translated window in
  step with the scaled fill: a text-color transition would leave half-swept letters at 3.18:1. The
  mobile menu keeps its plain "Resume" text link.
- 2026-10-02 - M9 (after the preview, Aarush saw cream in the filled Resume's border mid-sweep): the
  cream was the link's own rounded background under the clipped violet layer, so the two
  anti-aliased edges stacked and cream bled through the rim (edge pixels up to G 136 where violet is
  116). The cream is now a layer that slides out right as the violet scales in; edge pixels never
  exceed violet. The moving seam darkens at most one pixel column by ~15% for a frame (R 139 vs 163
  at 1x), no visible gap.
- 2026-10-02 - M9 (after the preview, Aarush saw the Resume pill change shape while it animated and
  snap back after): Chrome promoted the moving layers to GPU layers only during the transition and
  clipped them to the rounded ends differently then. Live frames in GPU Chrome at 1x showed edge
  pixels up to 139 levels off the rest/settled shape. The layers now have `will-change: transform`,
  so rest, sweep and settled render the same way: max 1 level (filled) and ~6 (outline, AA noise)
  in GPU Chrome, headless Chrome and WebKit at 1x, 1.5x and 2x.
- 2026-10-02 - M9 (after the preview, Aarush saw the Resume pill's right side not fully rounded): the
  violet was a `scaleX` layer, and with `will-change` a scaled layer keeps the raster it was drawn
  at (0 wide), so Chrome stretched it and the hovered pill's right end missed the ideal semicircle
  by up to 0.73 device px in headless Chrome at 2x (1.13 in GPU Chrome) vs 0.55 at rest. Nothing
  scales now (filled: a violet/cream strip slides one width; outline: the window carries the violet),
  and every moving layer overshoots the pill by 2 px each side so only the rounded clip forms the
  ends. Hovered ends now match the resting ones exactly in Chrome and WebKit at 1x/1.5x/2x/3x, left
  and right symmetric. Deviation from the brief: the fill slides instead of scaling (looks the
  same). The remaining 0.27-0.55 px at rest is the browser snapping the pill's fractional width, the
  same as before and on every pill.
- 2026-10-02 - M9: SocialLink for GitHub and LinkedIn in the hero, Contact, footer and the activity
  link. Both brand colors clear 3:1 on bg (5.94, 3.36), so the lighter variants aren't used. The
  label rule from the brief applies to every SocialLink: GitHub labels turn green (5.94:1), LinkedIn
  labels get a blue underline from the left. The activity link keeps its "View profile" label (the
  brief called it "View activity on GitHub").
- 2026-10-02 - M9: the footer opens with the hero's controls (the brief); its social links are 44 px
  icons to keep it compact. The footer no longer clips overflow (the wordmark clips itself) so the
  Ctrl/Cmd+C tag can show.
- 2026-10-02 - M9: Contact mirrors the hero: email pill, then Resume, GitHub, LinkedIn (one row from
  768, the links wrap under the pill at 640-767, hero-style rows below 640). The M8 text-only links
  wouldn't fit with icons.
- 2026-10-02 - M9: the M9 components' hover needs `(hover: hover) and (pointer: fine)`; keyboard focus
  plays the same effect plus the ring. Touch shows the copy icon at rest. No cursor effects.
- 2026-10-02 - M9: active section via IntersectionObserver on a band 30% down the screen (40% missed
  the ~350 px Tech stack section at 768x1024 once it was scrolled under the header); at the page end
  (a zero-size marker after the footer, seen from 2 px below the screen because the page height can
  end in a fraction of a pixel) the last linked section is current. A clicked nav link stays current
  until the visitor scrolls by wheel, touch or keys: on tall screens (1440x1400) the page ends before
  Stack reaches the band, and Contact lit up instead.
- 2026-10-02 - M9: scroll reveal hides only sections below the first screen when the script runs, never
  a /#link target or what's before it; focus reveals at once; print shows all.
- 2026-10-02 - M9: progress bar and header shadow are CSS scroll timelines written as longhands (the
  minifier folds a shorthand and browsers drop it), hidden under reduced motion.
- 2026-10-02 - M9: menu open/close uses @starting-style and allow-discrete on display and overlay;
  without them (Safari has no `overlay` transition yet) the close is instant. Re-check in M11.
- 2026-10-02 - M9: press scale is 150 ms (--dur-fast), not DESIGN's 100 ms: no 100 ms token.
- 2026-10-02 - M9: `build.inlineStylesheets: 'always'`. The shared component CSS became a third
  render-blocking file and Lighthouse mobile went 100 to 99 (FCP 1.4 to 1.5 s); inlined, FCP 1.1 s,
  100. Home page 237 KB raw, 40 KB gzipped.
- 2026-10-02 - M9: Lighthouse mobile, local production build, three runs each. Before: Performance
  100/100/100 (FCP 1.4 s, LCP 1.7 s, TBT 0, CLS 0), the other categories 100. After: 100/100/100 (FCP
  1.1 s, LCP 1.7 s, TBT 0, CLS 0), the other categories 100.
- 2026-10-02 - M9: WebKit 26.6 (Playwright) draws the email stroke (rect pathLength) and the icon
  fills like Chrome; full Safari pass in M11.

- 2026-10-02 - M9a: Aarush OK'd the proposal from the palette preview (qa/palette-preview.html):
  purple #a374ff stays the main accent, site 3's blue #18a0fb, cyan #17f1d1 and pink #ee46d3 join as
  accent-2/3/4 (link-hover and cta are aliases of accent-2), the yellow is --color-metric (value
  unchanged), the neutrals stay (they're already site 3's). Site 3's orange, #9d95ff, #00bad5, light
  pink and greens are left out (DESIGN.md 8.3).
- 2026-10-02 - M9a: --color-uva-blue-light is #6c7eb1, Jefferson Blue lightened in OKLCH (L .60), 4.78:1
  on bg, picked from three candidates; it replaces UVA Cyan #009fdf. The education border is one
  gradient ring (blue-light to orange, straight, OKLab), replacing M5's offset split.
- 2026-10-02 - M9a: section eyebrows and tag borders follow the page's color journey (Experience
  purple, Projects blue, Stack cyan, Activity and Contact pink) through a section-* utility; the
  progress bar, favicon bar and OG rule share one brand gradient (purple, blue, cyan). Yellow leaves
  the gradients so it only means "a number". og.png regenerated; icon links carry ?v=<hash>.
- 2026-10-02 - M9a: contrast is measured against the brightest background, from a compositing model
  checked against rendered pixels (DESIGN.md 8.7). LinkedIn's blue at 3:1 caps the background, so
  the washes are 4.5-5%, the breathing glow 5% and the cursor fill tiny. Aarush picked the "bold"
  lit-grid level: body text stays AA even on the 1 px lit line pixels, accent text ~4:1 there; the
  area between lines keeps every text color at 4.5:1 and every UI color at 3:1.
- 2026-10-02 - M9a: the page grid scrolls with the page and replaces the hero's and 404's
  grid-backdrop; its lines sit on the page's center (rounded to a pixel) plus multiples of 64, so
  the 768 column's edges fall on lines. The cursor glow is a window in page coordinates moved by
  transform (--mx/--my), its grid counter-shifted onto the page grid, its color mixed from four
  corner tokens in OKLCH via --px/--py. No hex in JS.
- 2026-10-02 - M9a: under reduced motion the cursor glow is off, not unsmoothed (the calmer option,
  WCAG 2.3.3); the washes and breathing glow stand still.
- 2026-10-02 - M9a: glass is the header and the mobile menu panel (the only two backdrop-filters);
  faux frost is the education tile, status pill and tech chips. Project cards get theirs in M9b.
  The header's scrolled state (tint 55% to 70% plus the overlay shadow) is time-based off a top
  marker, replacing M9's scroll-timeline shadow.
- 2026-10-02 - M9a: the nav wave drains the old item from the side nearest the new one (the brief's
  wording; the preview also showed "tail first") and fills the new one from its near side once half
  the old label has drained. 20 ms per letter; Experience to Contact ends at 360 ms.
- 2026-10-02 - M9a: the scroll-spy's current item is the nearest linked section at or above the
  reading band. The brief listed Tech stack as unlinked, but Stack is in the nav; Activity is the one
  without an item, and it keeps Stack current in both directions. The hero has none.
- 2026-10-02 - M9a: the hero has no location line; the intro animates the avatar and status row in
  its place (Aarush's OK), with the name, role line, one-liner and button row. It plays on the first
  load per tab, never with a #hash. This reverses the M1 "no entrance on the h1/lead" decision; LCP
  went 1.7 to 1.8-1.9 s in Lighthouse.
- 2026-10-02 - M9a: in/out timing is shared: every link and button switches --io-* variables on
  fine-pointer hover, focus or press, so hover-out runs at the 1.3x out timing. New interact:,
  ui-timing, ui-link and press utilities replace the copies in six components. The email pill's right
  end waits 55% of --dur-slow-out (measured on its path) before sliding back.
- 2026-10-02 - M9a: ResumeButton keeps its permanent will-change (the M9 pill-shape fix), the one
  exception to "will-change only while interacting" (Aarush's OK). The glow sets it only while moving
  (a break-test catch).
- 2026-10-02 - M9a: arrows nudge per link (2 px up and right) from one global rule; ProjectCard's
  card-level 4 px nudge is gone. That and the metric token rename are the only project card changes.
- 2026-10-02 - M9a: the placeholder images (src/assets/projects/*.svg, avatar.svg) keep raw hex: an
  <img> can't read CSS variables and real images replace them. Documented in DESIGN.md 8.2.
- 2026-10-02 - M9a: Lighthouse mobile 99 / 100 / 100 / 100 after (100 before): FCP 1.1 to 1.2 s, LCP
  1.7 to 1.8-1.9 s, CLS 0. The HTML is 44.0 KB gzipped (39.9 before). External component scripts were
  tried and made FCP 1.7 s; reverted. Stress test at 4x CPU: p95 17.5 ms at 60 Hz (main 17.6), 0 long
  tasks; at 120 Hz 10.0 ms vs main's 9.2.

- 2026-10-02 - M9b: site 3's projects section re-measured in WebKit (reference/site3/projects/, with
  measurements.json for 9c): rows from 1024 slide the title 48 px and recolor it over 500 ms; below 1024
  it's image cards with no hover; the reveal is blur + 24 px rise + scale .96 over ~700 ms, 150 ms
  apart. Verdicts in DESIGN.md 8.15. WebKit on macOS moves focus to links with Alt+Tab, not Tab.
- 2026-10-02 - M9b: the grid only shows in the hero (its pre-9a grid-backdrop, back on the hero and the
  404) and inside the cursor window, now 500 px across with a mask solid to 35% and a smoothstep
  falloff. The hero grid's ::before sits at z-index -2 without isolation, under the background layer,
  so the window lights its lines; both start at the column's center. Inside the window each lit line
  is the faint line under the corner color, so DESIGN.md 8.7's "bold" numbers hold. On the hero's own
  lines, green/accent text drops to ~3:1 on the 1 px line pixel (body text 9.4 and up), the same
  hairline exception 8.7 already records.
- 2026-10-02 - M9b: the window fades out over slow-out when the pointer leaves the window and back in
  over slow (it was base). No new layers or listeners.
- 2026-10-02 - M9b: project accents are violet (default), pink, aqua, orange and rose, from the palette
  (orange is site 3's --borange, rose sits between pink and orange in OKLCH). No greens, no blues (Live
  demo, LinkedIn), no yellow (numbers). The `accent` field defaults to violet, also when a CMS form
  leaves it empty. The placeholders show pink, aqua and orange.
- 2026-10-02 - M9b: --color-demo is #8cc3fc, a light sky blue (OKLCH .80/.10/250): .136 apart (OKLab)
  from accent-2 and more from everything else, 9.50:1 on surface, so its label takes the color like
  GitHub's. A cornflower (#5e8cf9) sat only .08 from accent-2.
- 2026-10-02 - M9b: cards are a thin border at rest (site 3's card look); the frost fades in on hover and
  focus. The article never moves, so it's a steady hover target and the 4 px strip under the card is
  gone; an inner surface lifts and tilts.
- 2026-10-02 - M9b: the glare sits over the content with mix-blend-mode: screen (behind the content it
  was hidden by the screenshot, where the pointer usually is). Its alphas (4.5-7%) are measured on
  rendered pixels so every text color keeps 4.5:1 at its peak; the first set (6.5-11.5%, from a
  compositing model) put GitHub and the shimmer at 4.1-4.4.
- 2026-10-02 - M9b: the title shimmer is purple into pink (accent-4), not blue, so the title never puts
  a second blue next to the demo blue; interpolated in OKLab so the band's middle doesn't dip.
- 2026-10-02 - M9b: the tilt lifts the side under the pointer toward the viewer (the card leans toward
  it, the way the links do). Text on the tilted surface is resampled, so it's a little softer while
  tilted; crisp at rest and on keyboard focus.
- 2026-10-02 - M9b: links fill on their own hover, not on card hover: a fill means "this link".
  SocialLink's fill moved into ui/FillLink (GitHub, LinkedIn, Live demo); SocialLink's markup is
  unchanged. Button's ghost variant (cards only) is gone.
- 2026-10-02 - M9b: the card script reads the pointer loop from window.pointerLoop instead of importing
  it. Two importers made Vite split the loop into a shared chunk, both scripts became external files,
  and Lighthouse's FCP went 1.2 to 1.6 s (9a saw the same). Now every script is inline again.
- 2026-10-02 - M9b: the touch press is checked by qa/m9b/touch.mjs on its own; inside the break-test file
  Chrome's emulated touch never set :active, though the same steps pass alone every time.
- 2026-10-02 - M9b: stress test at 4x CPU, p95 17.6 ms at 60 Hz (main 17.6), no long tasks; Lighthouse
  mobile 99/99/99 (before 100/99/99), CLS 0, FCP 1.2 s; new JS 1.3 KB gzipped. Numbers in DESIGN.md 8.16.

- 2026-10-02 - M9c: 9b (PR #18) was squash-merged first (Aarush's pick in the plan), so 9c branched from
  main.
- 2026-10-02 - M9c: the page is solid black (`--color-bg` #000000); the washes, breathing glow and page
  grain are gone (with their tokens). Every text and UI color gains contrast and surfaces separate
  better (surface 1.19:1, border 1.62:1), so no surface token was retuned. The header keeps its own
  grain, which reads as a #121212 bar on black. og.png regenerated.
- 2026-10-02 - M9c: the grid color is one ramp position (`--glow-u`: pink, purple, blue, cyan) from the
  eased window's x across the viewport and y down the page, three steps per screen, folded back at the
  ends (a triangle wave) so it never jumps. Purple sits at the hero's center. M9a's `--py` ran over the
  whole page height, so a screen of scrolling moved it ~0.13. "Bold" alphas kept: on black even the lit
  line pixels keep every text color at 4.9:1.
- 2026-10-02 - M9c: the title shimmer was already on `--ease-in-out` (420 ms); it's now 630 ms
  (`--dur-shimmer`) on a new, gentler `--ease-sweep` (peak speed 1.6x the average instead of 2.9x), with
  8% soft edges on a 280% background (36/64% stops would have left the title's ends tinted).
- 2026-10-02 - M9c: `shimmerFrom` / `shimmerTo` use the accent names plus blue (Aarush's pick):
  violet, blue, aqua, pink, orange, rose. Defaults violet → pink. The gradient moved from a :root token
  into the card's own rule (a var() in a :root token resolves at :root). src/lib/shimmer.ts warns at
  build time under 4.5:1; every pair passes today (lowest 4.90 in the model).
- 2026-10-02 - M9c: cards are frosted at rest (9b faded the frost in on hover). A hovered card also
  turns on backdrop-filter blur(12px), but on a black page it changes at most 3-4 of 255 levels on a
  few pixels: real glass with nothing behind it (see Open questions).
- 2026-10-02 - M9c: reveals are per block, 240 ms / 20 px / scale .98 with 40 ms stagger (cards 420 ms /
  16 px / 60 ms), 5% before entering, once; never on a reload or back/forward, and never at or before a
  /#link target or within a screen after it.
- 2026-10-02 - M9c: the parallax goes on the first card until M10a adds `featured` (Aarush's pick).
- 2026-10-02 - M9c: the filter state is `html[data-filter]` with build-generated CSS, so a shared
  #filter-<slug> link is applied before the first paint (CLS 0). Chips push history entries; their
  state carries the filter. Chips are `data-chip` (an attribute shared with the state matched both).
- 2026-10-02 - M9c: the live region names the technology ("Showing 2 projects built with Python"), so
  two filters with the same count still announce differently. The brief's example was "Showing 3
  projects".
- 2026-10-02 - M9c: the view transition keeps the page live (root not snapshotted), clicks pass
  through it, it's clipped below the header, and the content below the grid glides with the cards.
  Timing is static CSS by view-transition-class: a style sheet per click made every click a 50-75 ms
  long task at 4x. Changes within ~620 ms of the last one snap instead of starting another transition
  (each start restyles the whole page).
- 2026-10-02 - M9c: arriving cards fade in half of --dur-base after staying ones start gliding; at the
  same start they overlapped a card gliding out of their place.
- 2026-10-02 - M9c: WebKit's screenshots draw the live page under a running view transition, so its
  mid-filter images are frames of a 4x-slowed video (qa/m9c/vt-video.mjs). Its real rendering matches
  Chrome's.
- 2026-10-02 - M9c: stress test at 4x CPU, p95 9.3 ms over the run (filter phases 16.0-16.7), no long
  tasks; Lighthouse mobile 99/99/100 (before 100/99/99), CLS 0; new JS +1.7 KB gzipped. Numbers in
  DESIGN.md 8.18.
- 2026-10-03 - After 9c: the project reflow moves to FLIP (Web Animations on transform and opacity),
  replacing the View Transitions API - Aarush left it to me ("whichever is best"). The brief's rule is
  no long task over 50 ms, and the browser's first view transition on a page is one 50-106 ms task at
  4x; every view transition also restyles the whole page, which is why 9c needed a burst guard. FLIP
  keeps the look and timings, animates from where the cards are (so fast clicks need no snapping), and
  has none of the snapshot side effects (doubled links on resized cards, the header clip, WebKit's
  screenshot quirk). About 0.5 KB more JS.
- 2026-10-03 - (Reversed by Aarush after 9d, see below: the blur stays.) After 9c: the hovered card's backdrop blur is dropped - Aarush left it to me. On the black
  page it changes at most 3-4 of 255 levels, so it shows nothing; removing it frees the third
  backdrop-filter and the GPU work on a tilting card. The frost at rest stays.
- 2026-10-03 - After 9c: the grid lights up "strong" - Aarush asked for vivid without hurting
  readability. "Strong" is the brightest level at which every text color still keeps 4.5:1 on the 1 px
  lit line pixels: about halfway from bold to vivid (alphas about pink 22, purple 20, blue 19, cyan
  12.5%; bold is 16.8 / 14.5 / 13.9 / 9.3, vivid 28.6 / 26.6 / 24.6 / 16.4), lines about 1.43:1 against
  the page (bold 1.31, vivid 1.60). Full vivid would drop accent-colored text to ~4:1 on those pixels.
- 2026-10-03 - After 9c: no "More" chip - Aarush's call. The chips list every technology across the
  projects, however many rows that takes.

- 2026-10-03 - M9d: the footer drops its Resume, GitHub, LinkedIn and email controls (Aarush's call,
  answering the M9 open question): Contact ("Let's talk") sits right above it with all four. The
  footer keeps the © line, the credits and the wordmark. SocialLink/FillLink's icon-only `never`
  option was only the footer's and is gone.
- 2026-10-03 - M9d: the chip row, `--chip-ring` and `window.colorWave` are gone; ColorWaveLabel only
  follows `aria-current` now.
- 2026-10-03 - M9d (Aarush's picks in the plan): the reorder is FLIP, not the View Transitions helper
  the brief named (the after-9c decision below): every tile click scrolls, a view transition's
  snapshots can't follow a scroll, and the first one on a page was a 50-106 ms task at 4x. Tiles
  and tags are links (`#projects?tech=<slug>`, shareable, copy link and new tab work), the pill sits on
  the heading's line so it never moves the cards, and a tag click scrolls to the section's top like
  a tile.
- 2026-10-03 - M9d: the links are plain fragment links with an empty anchor per slug
  (`id="projects?tech=<slug>"`), so the browser does the scroll, the history entry, scroll
  restoration and the focus starting point; the script waits for the scroll to end, then reorders.
- 2026-10-03 - M9d: the cards move in the DOM too (not only CSS `order`), so tab order and screen
  readers match the screen; the build's `order` rules only cover a shared link's first paint.
- 2026-10-03 - M9d: `inGrid` (true for every project until 9e) decides grid vs overlay; it's not
  called `featured`, which already means the parallax card. Overlay-only technologies call the
  `openAllProjects` TODO stub (none today).
- 2026-10-03 - M9d: tech chips that link get a hover and focus state, reversing M6's "no hover" for
  those chips only; Astro, Tailwind CSS and Git stay static (no project uses them).
- 2026-10-03 - M9d: the cards rising to the top pass over the others while gliding (`z-index: 1`):
  in the first build the card moving down crossed over them and its text showed through their
  frost.
- 2026-10-03 - M9d: without `moveBefore` (Safari), the hovered card stays put and the others move
  around it: a card taken out of the document while hovered never got its `pointerleave` in WebKit and
  stayed tilted (break test).
- 2026-10-03 - M9d: component scripts are inlined at any size (`vite.build.assetsInlineLimit` as a
  function in astro.config.mjs; other assets keep Vite's 4 KB default). The 5.3 KB Projects script
  had become an external file and Lighthouse's FCP went 1.2 to 1.5 s.
- 2026-10-03 - M9d: stress test at 4x CPU p95 9.3 ms (tile and tag phases 9.2-9.3), no long tasks; a
  fresh page's first tile click at most a 34 ms frame (9c's first view transition: one 50-106 ms
  task); break tests 20/20 in Chrome and WebKit; Lighthouse mobile 99/99/99 (main 100/99/99), FCP
  1.2 s, LCP 1.9 s (main 1.7-1.8), CLS 0; inline JS +0.7 KB gzipped. Numbers in DESIGN.md 8.20.
- 2026-10-03 - M9d (after the PR, Aarush: "slightly longer ... easier to see"): the card highlight
  fades in over `--dur-slow` (was `--dur-base`) and holds 900 ms (was 600): 1.87 s in all, up from
  1.39 s. Reduced motion holds it 900 ms.
- 2026-10-03 - M9d (after the PR, Aarush: the resting cue "only in the mobile layout"): linked tech
  chips carry the link arrow at rest below 768 (where the header turns into the menu), none from 768.
  It's the site's own `arrow-up-right` (every link has it), 12 px, subtle; the chip's right padding
  drops 2 px so Languages still fits one row at 390. Frameworks gains a row at 390 and at 640-767.

- 2026-10-03 - After 9d: the hovered card's blur stays (Aarush), reversing the after-9c decision above to
  drop it. Removed from the list below; DESIGN.md 8.8 says so.

- 2026-10-03 - M9e (Aarush's picks in the plan): `featured` defaults to false (the grid is a curated
  set); `order` is replaced by `featuredOrder` (the grid; empty takes `allOrder`'s place) and `allOrder`
  (All projects; empty sorts last, then by title); `visible` (default true) hides a project everywhere.
  Placeholders 1-4 are featured in their old order.
- 2026-10-03 - M9e: a fifth placeholder, Project Five (not featured; TypeScript, Astro, Tailwind CSS), so
  the overlay shows more than the grid and Astro and Tailwind CSS have a project. BRIEF still says 4.
- 2026-10-03 - M9e (Aarush, answering the plan): a technology chosen on the page pulls the matching
  projects from every visible project into the grid, and clearing it shows only the featured ones
  again. This replaces the brief's "open the overlay" for technologies only non-featured projects use
  (9d's `openAllProjects` TODO): every tile reorders the grid. Without JS, those tiles go to /projects.
- 2026-10-03 - M9e: matching featured projects come first (by `featuredOrder`), then matching extras (by
  `allOrder`), then the other featured ones. Arriving extras rise in, leaving ones fade where they
  were.
- 2026-10-03 - M9e: "View all projects" is a link (#all-projects with JS, /projects without), like 9d's
  tiles: the browser adds the history entry, Back closes, copy link and a new tab open the overlay. A
  tag inside the overlay replaces the URL instead of pushing, so Back always closes the overlay.
- 2026-10-03 - M9e: the dialog's id is `all-projects-dialog`, not `all-projects`: after a fragment
  navigation the browser focuses the fragment's target, which pulled focus off the close button.
- 2026-10-03 - M9e: focus starts on the close button (as in the mobile menu) and returns to "View all
  projects" (the brief). WebKit draws its ring after a mouse open too (its rule for script focus);
  Chrome only after a keyboard open. A heading start was tested and behaves the same in WebKit.
- 2026-10-03 - M9e: closing reverses the opening all at once, no reversed stagger (the site's leaving
  motions unwind together, 8.15); a shared #all-projects link opens with no motion.
- 2026-10-03 - M9e: lite cards keep the lift, the accent ring, the glare (at its resting spot, no
  pointer tracking) and the link fills; no tilt, magnet, shimmer, title grow, image zoom, tag lift,
  parallax or hover blur, and no per-card script.
- 2026-10-03 - M9e: the overlay is three 352 px columns from 1024 (1088 px), two at 640-1023, one below; a
  glass bar (the menu's 82% tint) holds the title, the count, the pill and the X. /projects keeps the
  page column's two columns.
- 2026-10-03 - M9e: the frost is a fixed layer inside the dialog rather than `::backdrop`. I moved it
  there believing WebKit didn't blur `::backdrop` (commit 4f947ad says so); that was its screenshot API,
  which leaves out every top-layer backdrop-filter. Its video shows both versions blurred. The layer
  stayed: it's an ordinary element with a plain fade, tested in both engines.
- 2026-10-03 - M9e: the backdrop tint is 60% (72% at first read as solid black).
- 2026-10-03 - M9e: the cursor glow fades out while the overlay is open (html[data-overlay]).
- 2026-10-03 - M9e: the first open on a fresh page is one ~51-53 ms task at 4x CPU in 3 of 5 runs (under
  50 in 2); ~27 ms of it is showModal() making the page inert and styling the dialog, which the
  brief's <dialog> requires. Later opens are 34-41 ms frames, closes 23-25 ms, scrolling the overlay
  9.4 ms at most. Lighthouse unchanged (99/100/100/100, CLS 0). Numbers in DESIGN.md 8.22.
- 2026-10-03 - M9e: the reorder code moved out of Projects.astro into src/scripts/tech-order.ts and the
  pill into TechPill.astro; Projects.astro's script is their only importer, so it stays one inline
  script. Inline scripts 6.3 → 8.0 KB gzipped; the home page 50.6 → 56.1 KB gzipped.
- 2026-10-03 - M9e: /projects card titles are h2 (under its h1); Lighthouse's heading-order audit had it at
  98 accessibility.
- 2026-10-03 - Polish 1: Contact left the nav and the menu (Aarush). The section keeps #contact; while
  Activity or Contact is read, and at the page's end, Stack is the current item.
- 2026-10-03 - Polish 1: the status line is gone (Aarush), so hireability item 1 no longer asks for
  "open to internships" (BRIEF and DESIGN 7). `--color-status` stays: the styleguide uses it.
- 2026-10-03 - Polish 1: the map pin is a new glyph in ui/Icon, drawn on the set's 24 px grid and
  1.75 stroke; the set had no pin and no icon package was added.
- 2026-10-03 - Polish 1: Virginia goes under the name, beside the photo (Aarush's pick, asked in the
  plan, over "name and location centered together" and "below the buttons"). It's absolutely
  positioned, so the name stays exactly centered on the photo.
- 2026-10-03 - Polish 1: at 390 the photo stays 124 px and the name wraps onto two lines ("Aarush /
  Penmetsa"): one line would need a photo of 87 px or less (the name is 256 px wide; 358 - 16 - 256),
  which would break the row's height. One line from ~410 px up; at 320 it still fits.

- 2026-10-03 - M10a: a project's single `impact` line is replaced by `metrics`, 0-3 rows of `text` and an
  optional `type` (`auto` by default). Form-friendly for M10b: a row with no text is dropped, an empty
  type means `auto`, a number in `text` reads as text; a fourth row or an unknown type fails the build
  with a plain message. `impact` is gone (no fallback): every placeholder moved over.
- 2026-10-03 - M10a: placeholders 1-4 cover all eight types (3, 2, 2, 2 metrics; every one detected),
  and Project Five shows an explicit `type: speed` where auto would say `other`. (After the PR, Project
  One's stars moved to the new `stars` field, below, so the cards show seven of the types.) No placeholder has zero
  metrics any more (Project Four showed "no impact line"); with none the row isn't rendered.
- 2026-10-03 - M10a: the set had none of the eight glyphs, so they're drawn for the site on its 24 px grid
  and 1.75 stroke, like polish 1's map pin; no icon package. `ui/Icon` takes a list of paths so a part
  can move alone (clock hands, download arrow, bars, the dot's ring). Icons are 14 px (the hero's pin
  is 16): the same height as the `small` digits beside them (qa/metrics/icons.png compares both).
- 2026-10-03 - M10a: the "accessible label" is a visually hidden "<label>: " before the text ("Users:
  120 weekly active users"), the hero's "Location:" pattern; the icon stays `aria-hidden`. Labels: Users,
  Percentage, Speed, Time, Money, Stars, Downloads, Result.
- 2026-10-03 - M10a: detection keeps the brief's rule order except money before time, so "$1,200 a year
  saved" is money, not time. Also: "users" only in the plural (so "30 minutes per user" is time), `ms`
  in lowercase only ("MS" isn't milliseconds), and € and £ count as money. "40% faster load time" is
  `percent` because `%` comes before "faster"; `type: speed` gives it the bolt.
- 2026-10-03 - M10a: detection runs in ProjectMetrics at build time, not in the content schema: Astro
  caches parsed entries, so a schema-side rule change could leave stale types until the cache clears.
- 2026-10-03 - M10a: `--color-live` is an alias of `--color-status` (#0ae448, site 3's green, the old hero
  status dot): 10.43:1 on a card at rest, 9.20 at the glare's peak (3:1 asked).
- 2026-10-03 - M10a: (Superseded after the PR, see below.) The dot pinged three times (4.8 s) when its
  card appeared, then rested, instead of pulsing forever: M1 dropped site 3's endless ping under WCAG
  2.2.2. Hover or focus added one more ping.
- 2026-10-03 - M10a: hover motions are keyed by icon, not type, so swapping a type's icon brings the
  new icon's motion; an icon without one lifts 2 px like the tags. Held ones (arrow up, arrow into the
  tray, lift) follow the card's `--on` like the tags; one-shots (flicker, hands sweep, coin flip,
  twinkle, bars) restart on each hover and stop at once on leave, like the shimmer. Lite cards (All
  projects) skip them, as they skip the tag lift.
- 2026-10-03 - M10a: the bars dip to half height (at .35 the short bar shrank to its round caps and the
  chart read as dots mid-motion); the ring fades linearly while it grows on ease-out (one ease-out for
  both made it vanish before it spread).
- 2026-10-03 - M10a: measured (DESIGN.md 8.24): Lighthouse mobile 99/100/100/100, the same as main in the
  same session (FCP 1.2 s, LCP 1.9 s, CLS 0); home page 56.3 → 58.4 KB gzipped, no new JS; no long tasks
  or long frames at 4x CPU; metric text at least 10.93:1 at the glare's peak; no horizontal scroll at
  320-390, and a long metric wraps under its own text. The headed stress test wasn't re-run (no new
  script; the 4x headless sweep stands in for it).
- 2026-10-03 - M10a (after the PR, Aarush: "Pulse only on hover"): the users dot is still at rest and
  pulses, a ring every 1.6 s, only while its card is hovered or keyboard-focused, from 160 ms with the
  other icons; it stops the moment the card turns off. Hover-started motion isn't covered by WCAG
  2.2.2. `--live-pulse-count` is gone.
- 2026-10-03 - M10a (after the PR, Aarush): GitHub stars are their own field, `stars` (a whole number),
  not a metric: "1.2k" and a star, `small` and `text-subtle`, on the right of the title row, centered on
  the title's first line however it wraps. Short counts round down (1,999 is "1.9k"), with plain
  arithmetic in src/lib/count.ts (no Intl, same text on any build machine); screen readers get the
  exact count ("1,200 GitHub stars"). Empty or 0 shows nothing. The star twinkles once with the title
  (60 ms) on hover or focus, not on lite cards. Placeholders: Project One 1,200, Project Three 86.
- 2026-10-03 - M10a (after the PR): (Superseded by the answers below.) The `stars` metric type stayed,
  for other star counts. Lighthouse unchanged (99/100/100/100); home page 58.6 KB gzipped.
- 2026-10-03 - After 10a (Aarush's answers): the `stars` metric type is gone, so stars only show by the
  title; a metric about stars now reads as `other` (seven types, all on the placeholders). M10 will
  fill each project's `stars` from its repo at build time (done in M10b, below).

- 2026-10-04 - M10b (Aarush's picks in the plan): simple-icons ^16.34, devicon ^2.17 and yaml ^2.9 are
  devDependencies, read at build time only (nothing reaches the browser). devicon unpacks to 135 MB
  (mostly .eps sources and CI tools; only its SVGs are read); Vercel's build cache is now 149 MB and a
  preview build still takes ~16 s. yaml was already installed through Vite.
- 2026-10-04 - M10b: all content is YAML in src/content/: settings/site.yml (Settings), settings/sections.yml
  (Sections), and one file per entry in projects/, technologies/, experience/, education/, with strict
  schemas. src/data/site.ts and src/data/tech.ts are gone; components read settings through
  src/lib/site.ts. Steps 1, 4, 5 and 6 measured pixel-identical at 1440/768/390.
- 2026-10-04 - M10b: a technology's id is its file name (`python.yml`, a custom glob `generateId`),
  because a Pages CMS reference can only store the file's path, its name or a field value, never a bare
  id. Reference fields store `{name}`, so the value is exactly what Astro's reference() looks up. The CMS
  can't rename technology files (references would break); renaming the Name field is safe.
- 2026-10-04 - M10b: media live in src/assets/media/ (images: projects/, logos/, site/) and
  src/assets/documents/ (PDF), written into content as `../../assets/...`. Checked by running Pages CMS's
  own path functions (swapPrefix, normalizePath) on the config: uploads write that path and read back to
  the repo path. The placeholder images, the avatar and og.png moved there (public/placeholders is gone).
- 2026-10-04 - M10b (Aarush's pick): logos are looked up in Devicon first, then Simple Icons, so every
  chip keeps M6's full-color look (the package files are byte-identical to the vendored ones, which are
  gone). Near spellings match (Vue → vuejs, HTML → html5, Postgres → postgresql). The override is a
  Simple Icons slug or `devicon:<name>` (Spring Boot: `devicon:spring`). No match: a neutral code glyph
  in text-subtle and a build warning; a file with <script>/<style>/<foreignObject> shows the glyph too
  instead of failing a CMS-triggered build. `npm run icons:check` exits 1 when any technology falls back.
- 2026-10-04 - M10b: categories are Languages / Frontend / Backend / Tools (Frameworks split). Placeholder
  mapping (mine): Frontend React, Astro, Tailwind CSS; Backend FastAPI, Spring Boot, PostgreSQL; Tools
  PyTorch, Git, Docker. The Tech stack gains a group: +78 px at every width.
- 2026-10-04 - M10b (Aarush's picks): the technology descriptor is stored, not shown (M6's chips have
  none); the Settings bio isn't shown either: it's the Person structured data's description.
- 2026-10-04 - M10b: GitHub stars are fetched, never typed (the M10 item decided after 10a): a second
  GraphQL request asks for each repo's stargazerCount; a repo it can't read keeps its last good count.
  Verified with withastro/astro (63k), Aarush-Pen/SnapAsk (0, so nothing shows), a missing repo (kept its
  previous 7) and a bad token (the whole last file kept). The placeholders link to the profile, not a
  repo, so Project One's 1.2k and Three's 86 are gone and every build warns 5 times until real repos
  land. The seed has no counts: Vercel shows no stars until GITHUB_TOKEN is set there.
- 2026-10-04 - M10b: project images are a <Picture> (AVIF, WebP, the source format as fallback) at
  360/720/1080 px, cropped to 16:10 at build time around `imageFocus`, which also sets object-position
  (Astro doesn't enlarge a source smaller than a width, so CSS crops those) and the hover zoom's origin.
  SVG placeholders stay one <Image> (sharp won't convert SVG). Verified with a 1200x2000 PNG (top and
  bottom focus) and a 500x200 JPG written in the exact Pages CMS path format, then removed.
- 2026-10-04 - M10b: a project button shows when its toggle is on and its URL is filled; a hidden or empty
  one still needs `linkNote` (hireability item 5). The form also has `role` and `linkNote`, which the
  brief's field list left out but the cards show. Links must be http(s).
- 2026-10-04 - M10b: Settings beyond the brief's list, all shown today: photo + alt, affiliation (the role
  line's "UVA '28"), footer text and credits (`[label](url)` links, http(s) or mailto only), link-preview
  alt text. The OG image is a Settings image cropped to 1200 x 630 at build time; the contact line moved
  to Sections, Contact. The hero photo is an astro:assets image now (eager, 1x-3x for photos).
- 2026-10-04 - M10b: /resume.pdf is a prerendered endpoint (src/pages/resume.pdf.ts) serving the PDF chosen
  in Settings (import.meta.glob with ?inline), byte-identical; a renamed upload was tested. /resume.pdf
  404'd before (there was no public/resume.pdf), so a placeholder PDF (Chrome print) stands in.
- 2026-10-04 - M10b: Sections hold each section's visible toggle, eyebrow, heading and (Experience, Projects,
  Stack) nav label. Hiding a section drops its nav link; hiding Projects also unlinks the tech chips and
  drops the 404's "See projects", and /projects' back link goes home. The brief said Tech stack has no nav
  link; it does (Stack), and the same rule covers it. Tested with Projects and Stack hidden.
- 2026-10-04 - M10b: roles use `role`/`organization`, month dates (Pages CMS's date field with format
  yyyy-MM), a `current` toggle instead of `end: present`, 1-3 bullets, visible and order (999 keeps date
  order). Education: school, degree, graduation ("Expected" until the month passes at build time),
  coursework, visible, order, and M5a's logo fields.
- 2026-10-04 - M10b: the GitHub username is a Settings field; scripts/fetch-github.mjs reads it. Data for
  another login is left out with a warning instead of failing the build (M7 failed it), since a CMS
  change could otherwise block every deploy until the seed is regenerated.
- 2026-10-04 - M10b: `npm run cms:check` runs first in prebuild and fails on select options that differ
  from the code (metric types, categories, accents, shimmer colors, image focus, logo options), a default
  outside its options, a reference to a missing technology, a content key .pages.yml lacks (a CMS save
  would delete it) and a missing media file. Schema errors go through `friendly()` in
  src/content.config.ts: one plain sentence per field instead of Astro's doubled Zod text.
- 2026-10-04 - M10b: .pages.yml keeps Pages CMS's default save (no merge), so clearing a field really
  clears it; cms:check guarantees no key would be dropped. It passes Pages CMS's own config schema
  (lib/config-schema.ts run with zod/v3), and rewriting all 22 files the way a CMS save does (same yaml
  library, empty fields as "" or null) builds pixel-identical.
- 2026-10-04 - M10b: `engines` is >=22.18.0: the scripts import .ts files directly (Node strips types by
  default from 22.18); Vercel runs 24.x.
- 2026-10-04 - M10b: measured: the only visible changes from main are the Tech stack's fourth group (+78 px)
  and the two typed star counts; Lighthouse mobile 99/100/100/100, FCP 1.2 s, LCP 1.9 s, CLS 0 (as in
  M10a); home page 59.3 KB gzipped (58.6). Captures: qa/m10b/1440.png, 768.png, 390.png.

- 2026-10-04 - M10: .github/workflows/refresh-github-data.yml runs daily at 10:17 UTC (6:17 am EDT, 5:17 am
  EST) and on demand (`workflow_dispatch`). It POSTs to the Vercel deploy hook in the repo secret
  VERCEL_DEPLOY_HOOK (`curl -fsS -X POST`), so Vercel rebuilds main and prebuild refetches github.json:
  the calendar, total, pinned repos and every project's stars. One step, no checkout,
  `permissions: contents: read`, a 5-minute timeout. The URL reaches the shell only through `env`
  (never `${{ }}` inside the script) and is never echoed. curl's errors name only the host or the HTTP
  status (checked locally against a 501 and a refused port). An empty secret fails with an `::error::`
  line. The repo is private, so GitHub's 60-day schedule shutoff doesn't apply; each run is ~1 Actions
  minute.
- 2026-10-04 - M10: the workflow can't run before merge: `workflow_dispatch` (button and API) needs the file
  on the default branch, and schedules only run from main.
- 2026-10-04 - M10: "Updated October 4, 2026" sits under the Activity footer row in `caption` subtle
  (6.70:1), as a `<time>` carrying fetchedAt's full timestamp. The label is fetchedAt's UTC day
  (formatDay, no Intl); the daily build lands on the same day in Virginia. A build that falls back shows
  the fallback's own date (the seed's is October 1, 2026), so the line never claims fresher data than
  the page has. It shows only with the calendar. No margin: it sits 12 px under the text at every width,
  with no horizontal scroll from 320 to 1440. Captures: qa/m10/activity-1440.png, 768, 390, 360.
- 2026-10-04 - M10: GITHUB_TOKEN is in Vercel for Production and Preview (set 2026-10-04). The production
  build of 2f563ef and this branch's preview both logged "[github] 230 contributions in the last year",
  a live fetch, and the preview shows "Updated October 4, 2026".

- 2026-10-04 - Polish 2a: every glass card blurs at rest, past 9a's three-backdrop-filter cap - the
  stress test passes on p95 (9.2 ms in every run, 20 allowed). Its only long tasks over 50 ms are the
  All projects overlay's first open on a fresh page, 50-58 ms on main too; the glass doesn't change it
  (A/B and blur-off runs, DESIGN.md 8.25), so the IntersectionObserver fallback wasn't built.
- 2026-10-04 - Polish 2a: the project card's image, body and glare moved into an isolated `.card-body`
  beside the glass - the glare's `mix-blend-mode` made the surface a separate layer that hid the page
  from any `backdrop-filter` inside it (so M9c's hover blur never blurred anything).
- 2026-10-04 - Polish 2a: the tech chips keep the faux `frost` - not part of the request.
- 2026-10-04 - Polish 2a: the build's shimmer check models the glass (sheen at its corner, white
  grain, the cursor's lit lines as the 15 px blur leaves them); it's stricter than what renders.
- 2026-10-04 - Polish 2b: without JS, card tags stay plain text and only tiles get the link fallback
  (`#projects`, or `/projects` for technologies only non-featured projects use) - Aarush's pick; a
  `#projects` link inside the section would only jump to its top.
- 2026-10-04 - Polish 2b: overlay tags are buttons too but keep `replaceState` - Aarush's pick, so Back
  still closes the overlay (8.21).
- 2026-10-04 - Polish 2b: a keyboard press on a tile or tag moves focus to the Projects heading, so Tab
  goes on to the clear button as the fragment link did - the link left focus on `<body>` with no ring;
  the heading now shows the ring (as after clear). Focus-then-blur would hide it, but WebKit then loses
  the Tab starting point. Mouse clicks show no ring.
- 2026-10-04 - Polish 2b: the link-arrow nudge rule matches `button` as well as `a`, and linked chips get
  `cursor-pointer` - Tailwind 4 gives buttons the default cursor.
- 2026-10-04 - Polish 2b2: `history.scrollRestoration` is `manual` for good, and each entry's position
  lives in `history.state.scrollY` (plus `sessionStorage` by URL for WebKit's Back from another page) -
  Chrome decides a reload's restoration from the entry before the reload, so a `manual` set on
  `pagehide` or on load comes too late (measured: it still restored, or partly restored 2 px).
- 2026-10-04 - Polish 2b2: Inter preloaded, both fonts `font-display: optional` - Aarush's pick (my
  recommendation). Inter's fallback wrapped an Experience bullet, moving the page below it 24 px on swap.
  A slow first visit shows the fallbacks for that view. Lighthouse mobile stays 100/100/100/100.
- 2026-10-04 - Polish 2b2: shared `#fragment` links land at once instead of the smooth glide from the
  top - Aarush's pick; the glide aimed before the font swap and could miss by 24 px.
- 2026-10-04 - Polish 2c: the nav wave's letters are Web Animations (from each letter's current color),
  not CSS transitions with per-host delays - a redirect mid-wave has to reschedule letters whose target
  doesn't change (a pending drain reversing direction), which a transition can't do without snapping.
  Colors stay in ColorWaveLabel's CSS; JS only reads them. 9a's "drain from the side nearest the new
  item" rule is replaced (Aarush's spec).
- 2026-10-04 - Polish 2c: the wave's speed is a sweep time (`--wave-sweep`, 250 ms first letter to
  last), not a per-letter step - one speed across items and gaps, and it keeps the longest wave under
  400 ms if the nav labels get longer in Pages CMS.
- 2026-10-04 - Polish 2c: the scroll-spy is a rAF-throttled scroll listener reading five section tops
  (plus a ResizeObserver on the body), not an IntersectionObserver band - the 24 px buffer needs the
  current section's position on both sides of the line. Frame times at 4x CPU match main (p95 9.2 ms,
  no long tasks).
- 2026-10-04 - Polish 2c, round 2: items the wave crosses light up in passing instead of staying unlit -
  Aarush's request after the first preview, so the selection reads as moving through the words. Their
  letters hold the accent until the front has crossed the word plus a third of `--dur-fast`; the new
  item's timing is unchanged.
- 2026-10-04 - Polish 2c: below 768 the header nav is hidden (the mobile menu has no wave), so the wave
  applies from 768 up; "all widths" there means 768 and 1440.

## Open questions for Aarush
- Light mode: four light colors measure a little under their line in one state each. Kept as you gave them; both versions are in the PR. Change any?
- Education card photo: its license (CC BY-SA 2.5) asks for a visible credit. Add one to the footer (Pages CMS, Settings, footer credits)? Proposed:
  "Rotunda photo by [Todd Vance](https://commons.wikimedia.org/wiki/File:Rotunda-dusk.jpg), [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), edited."
- M11 fresh-eyes review, left for you (each reverses an earlier call, so I didn't change them):
  - (polish/elements tried counts instead; Aarush kept the arrow.) The ↗ on the mobile tech chips read as "leads off the site, but where?" (they open All projects with it
    first). Keep it, swap it for another cue, or drop it (M9d after-PR)?
  - "What he's looking for and when" is only in Let's talk: bring back a hero line such as "Seeking a SWE
    internship, Summer 2027" (polish 1 removed the status line)?
  - Dates on projects ("how recent is each one?"): add a month/year field to the CMS and the cards?
  - Contact in the desktop nav (polish 1 removed it)?
  - The giant cropped "Aarush" looked "clipped, not intentional" to it; both reference sites crop theirs (M8:
    keep). Keep?
  - "Software Engineer" next to "Computer science student": fine, or "Software Engineering student"?
- Phone layout: try the menu on your iPhone when convenient. Playwright's WebKit is close to Safari, not the same.
- Polish 2g: the placeholder covers are gray, so Auto and Image colors give grays until real screenshots
  land; the placeholders keep their old presets. Switch each real project to Auto (or an image color) when
  its screenshot is in?
- `qa/polish-2d/break-9e.mjs` now fails 33 cases in Chrome and 31 in WebKit, on main too: expectations from
  before polish 2e (a grid of five, a landed overlay closing to a bare URL) and 2i (cards with inline
  entrance styles count as "leftover"). Rewrite it to today's rules before the next overlay change?
- GITHUB_TOKEN: set in Vercel for Production and Preview, and builds there fetch live data. There's
  still no local .env, so `npm run dev` and local builds keep the 2026-10-01 github.json ("Updated
  October 1, 2026"). Add the token to .env if you want fresh data locally.
- M10: after merging, run the workflow once by hand to confirm the deploy hook works (the PR
  explains how). The first scheduled run is the next 10:17 UTC.
- Pinned repos: your profile has 0. Hireability item 8 wants them to match the projects on the page:
  pin those repos once the projects are real. Want them listed under the calendar too (data is
  already fetched)?
- Pages CMS: install the GitHub App on Aarush-Pen/Portfolio only and sign in (docs/CMS.md, "Signing in").
- Polish 2n placeholder groups: PyTorch is in Frameworks and PostgreSQL in Developer Tools. Move any in Pages CMS
  (Technologies, Group), or add a group for them in Tech groups.
- Polish 2n: in Pages CMS, the Technologies list's group column may show the group's file name (e.g.
  `developer-tools.yml`, which stays after a rename) rather than its Name. Say if you'd rather drop the column.
- M10b: /resume.pdf serves a placeholder PDF until you upload yours (Settings, Resume).
- Degree and major for the Education entry (BRIEF says FILL IN; it shows "Degree and major (TODO)").
- Relevant coursework: 3-5 real courses, or drop the line (placeholder "Course One, Two, Three").
- Experience entries, or keep 2 placeholders?
- Tech stack: your real list per group (Languages / Frameworks / Developer Tools to start; add, rename or hide
  groups in Tech groups). A placeholder set is in Pages CMS, Technologies.
- Hero avatar: send a photo, 6:7 portrait, at least 720 x 840 px (the placeholder SVG shows for now).
- (Answered: done, a cream light theme, in the Light mode milestone.) Dark only for v1, or do you want a light theme later?
- Contact line: keep "Hiring an intern, or building something interesting? Email is the fastest way
  to reach me." or write your own (Pages CMS, Sections, Contact).
- OG image: regenerate src/assets/media/site/og.png with the photo once it arrives, if you want it on
  the card (polish 1 regenerated it with the location line), or upload one in Settings.
- Real org logos for the roles (and UVA, if you want one in the tile)?
- Activity link: it reads "View profile" (aria "View profile on GitHub"). Rename it to "View activity
  on GitHub", as the M9 brief called it?
- PR #14 (feat/cool-palette) is still open from the reverted first 9a; M9b supersedes its card and
  demo-color changes. Close it? (Its local captures moved to qa/m9b-cool-palette/.)
- Headroom after M9b: the home page is 46.7 KB gzipped and Lighthouse mobile is 99. Real project
  screenshots will scroll under the header glass (re-run qa/m9a/glass-contrast.mjs; raise the scrolled
  tint if a light screenshot drops the nav under 4.5:1), and the glare's screen blend sits on them
  (re-run qa/m9b/contrast.mjs once they're in).
- M9b glare: 4.5-7% keeps every text color at 4.5:1, so it's a soft light, not a bright spotlight. A
  brighter glare would need it to skip the text area (e.g. only over the image). Want that?
- M9b: project accents on the placeholders are pink, aqua and orange to show the range; pick each real
  project's accent when the content lands (M10b's CMS form).
- M9d: a tech chip links when a visible project uses it (since M10b projects pick technologies from the
  list, so the spelling always matches). Add Astro / Tailwind CSS / Git to a project if you want those
  chips to link.
- M9e: the first open of All projects on a fresh page is a ~51-53 ms task at 4x CPU in some runs, just
  over the 50 ms rule, almost all of it showModal(). Accept it, or should I try warming the dialog up
  in idle time (a hidden render after load; it would fetch the lazy images early)?
- M9e: Project Five is a placeholder. Keep a non-featured slot when the real projects land, or drop it?
- M10a: "40% faster load time" shows the trending arrow (percent), since `%` is checked before
  "faster". Should speed words win over `%`? It's swapping two lines in metric-types.ts.
- M10a: screen readers hear "Users: 120 weekly active users" and so on. Keep the labels, or reword
  any (Percentage, Result)?

- Smooth entrances: a very fast scroll on a slow computer drops more frames than before (55% over 12.5 ms at 4x slowdown,
  38% when it skipped the entrances). A lower `--reveal-pace` brings it down (47% at 1). Keep 2?
- Technology filter: a grey card's body text is at most 4.4:1 and its role line and tags 2.8:1 (the brief asks for 4.5:1), back
  to full on hover or focus. Keep `opacity(0.55)`, or raise it? 0.57 brings the body text to 4.5, and about 0.8 the rest.

## Still placeholder
Checked in M11 (src/content/ TODOs, "Placeholder", example.com, placeholder media):
- Projects: all five (Project One to Five; Five not featured): titles, summaries ("Placeholder. One line on
  what it is and why it exists."), roles, made-up metrics, gray SVG covers
  (src/assets/media/projects/project-1..5.svg) and their alt text ("Placeholder image for Project N").
- Project links: every GitHub URL is the profile (https://github.com/Aarush-Pen), so no stars show (five build
  warnings); Live demo is https://example.com on Projects One, Two, Four and Five; Project Three's note
  reads "No live demo. TODO, one line on why (e.g. it needs a local GPU)."
- Project colors: the placeholders keep presets (violet, pink, aqua, orange, rose); Auto once covers are real.
- Experience: two roles ("Role Title", "Organization · City, ST"; "Software Engineering Intern",
  "Company Name · City, ST"), placeholder bullets, and placeholder logos
  (src/assets/media/logos/placeholder-square.png, placeholder-wide.png).
- Education: "Degree and major (TODO)" and coursework "Course One, Course Two, Course Three".
- Tech stack: the placeholder set (12); Git is listed but no project or role uses it (hireability item 6).
- Hero photo: src/assets/media/site/avatar.svg (placeholder silhouette).
- Link preview: src/assets/media/site/og.png (no photo yet; regenerate from /preview/og or upload in Settings).
- Resume: src/assets/documents/resume.pdf, a placeholder page.
- Bio (Settings; search data only): "Placeholder. …".
- Contact line (Sections, Contact): my wording, marked TODO.
- GitHub profile: 0 pinned repos (hireability item 8).

## Remove or exclude before launch
- /styleguide: deleted in M11 (with the `tokens.ts` lists only it read).
- /preview/logos, /preview/og and /preview/colors (src/previews/, noindex): never built in production
  (`VERCEL_ENV=production`) and filtered out of the sitemap (M8, polish 2g). Kept after launch: logo crops,
  the OG image source, and project colors.
