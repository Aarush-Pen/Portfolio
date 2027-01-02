# Portfolio: Aarush Penmetsa

Personal portfolio. Astro + Tailwind CSS, static output, deployed on Vercel from GitHub.

## Read first, every session
1. docs/BRIEF.md: the full spec (references, content, rules). Source of truth for WHAT to build.
2. docs/DESIGN.md: tokens and section specs (exists after Milestone 1). Source of truth for HOW it looks.
3. docs/PROGRESS.md: what's done, decisions, open questions.

## Hard rules
- Never copy text, images, logos, illustrations, videos or bundled JS from the reference sites.
- Ask before installing any package beyond Astro, Tailwind and their official integrations.
- Never commit secrets. Tokens live in .env locally and in Vercel env vars. Never put a secret in a PUBLIC_ variable.
- Every animation respects prefers-reduced-motion.
- Work on one milestone per session. Don't start the next one without my go-ahead.

## Locked for the scroll redesign
- Content is locked. Do not add, remove or reword anything in src/content/, any visible text, link,
  image, logo, alt text, section name or nav label, or the resume. If you think a content change would
  help, show me the current and proposed versions and wait for my yes. I'll fill in missing content
  myself, so don't point out placeholders.
  One exception, mine (Education card photo milestone): the UVA Rotunda behind the education card.
- Colors and fonts are locked: every color token in tokens.css, the accents, Manrope and Inter, and
  their sizes and weights. The dark colors stay as they are. The light ones (Light mode milestone) are mine
  too, and live in the light block of tokens.css, `:root[data-theme='light']`: any new color needs a value in both.
  One exception, mine (Hero layout milestone): the name's larger size from 1024, in the hero only.
  Another, mine (Background washes milestone): the five `--wash` tokens, the faint section colors at the
  page's edges. They stand still: no breathing glow, no page grain.
  More, mine (Fuller page milestone), locked again as they are now: the five section colors and the calendar's
  in both themes, the light theme's deeper ink and whiter cards, the fainter `--wash` tokens, the grid patches
  and the margins' colored squares (`--grid-scatter`, `--cell-*`), section titles in their section's color, and the outlined section numbers from 1024 (decoration:
  not text, never read out). `--color-bg` stays #000000, and the dark theme's grid and squares stay quiet: fewer
  and fainter than the light theme's.
- Hero content is locked: same photo, words, links and intro.
- Project card interactions are locked: everything in DESIGN.md 8.15, including tilt, lift, glare,
  ring, zoom, parallax, title growth, shimmer, tag lift, metric motions and magnet.
  One exception, mine (Projects section milestone): the image zoom's timing. It starts with the card and
  slows down along with its tilt (`--ease-glide`), in and back. Its size stays locked.
  Another, mine (Tilting project cards milestone): the featured cards lean and fade as they scroll, in a
  wrapper of their own (`.card-lean`, DESIGN.md 4.4). It never touches the card's own transforms, and only the
  home page's featured list does it.
  Another, mine (Fuller page milestone): at rest each card's glass and edge take a little of its own color
  (`--card-tint`), and the waiting cards fade less. The hover animation is the same.
- Section order stays Hero, Experience & Education, Projects, Tech stack, Activity, Contact. The nav
  keeps its three links.

## Git workflow
- Start every milestone from an up-to-date main: git checkout main && git pull
- One branch per milestone, named as in docs/PROGRESS.md.
- Commit after EACH working feature, not once at the end. Conventional Commits
  (feat:, fix:, style:, refactor:, docs:, chore:), imperative subject under 72 chars.
- Before every commit: npm run build must pass (and npx astro check once Astro exists).
- Push after every commit: git push -u origin <branch>
- Before opening the PR, tick the milestone in docs/PROGRESS.md and log any decisions there.
- Finish with gh pr create: title = milestone name; body = what changed, how to check it,
  screenshot paths, anything left open. Then STOP and give me the PR link and the Vercel
  preview link (from gh pr view --comments).
- Merge only when I reply "merge": gh pr merge --squash --delete-branch,
  then git checkout main && git pull
- Never force-push. Never commit directly to main.

## Commands
- npm run dev: dev server at http://localhost:4321
- npm run build: production build
- npm run preview: serve the production build
- npx astro check: type and template checks
- npm run cms:check: .pages.yml vs the code (select options, references, unknown fields, media); runs in prebuild
- npm run icons:check: every technology and the logo it resolves to
- npm run github: fetch GitHub activity and project stars into src/data/github.json (also in prebuild)

## Screenshots
- Widths: 1440, 768, 390.
- References: reference/<site>/<width>.png. QA: qa/round-<n>/<width>.png. Both are git-ignored;
  reference captures are other people's work and are never committed.
- Playwright MCP may save to its own output folder. After saving, check the file is at the
  path above and move it if not. Don't paste screenshots into chat; read them from disk.

## Code layout
- src/components/<Section>/ per page section; shared pieces in src/components/ui/
- All content is YAML in src/content/, edited in Pages CMS (forms in .pages.yml, guide in docs/CMS.md):
  settings/site.yml (name, links, resume, SEO, footer), settings/sections.yml (section toggles,
  headings, nav labels), and one file per entry in projects/, technologies/, tech-groups/, experience/,
  education/.
  Strict schemas in src/content.config.ts; components read settings through src/lib/site.ts.
- Media: src/assets/media/ (images, resized by astro:assets), src/assets/documents/ (resume PDF,
  served at /resume.pdf by src/pages/resume.pdf.ts). Content stores them as ../../assets/...
- src/data/: option lists shared by the schemas and .pages.yml (metric-types.ts, content-options.ts;
  cms:check compares them) and github.json (generated, git-ignored)
- Adding a content field: the schema, .pages.yml (same name) and the content files; run cms:check.
- Tech logos come from the devicon and simple-icons packages at build time (src/lib/tech-icons.ts).
- Tokens only in src/styles/tokens.css + the Tailwind theme. No raw hex values in components.
- Zero client JS by default; interactions are small vanilla <script> blocks in components.
