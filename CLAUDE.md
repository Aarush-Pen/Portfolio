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

## Screenshots
- Widths: 1440, 768, 390.
- References: reference/<site>/<width>.png. QA: qa/round-<n>/<width>.png. Both are git-ignored;
  reference captures are other people's work and are never committed.
- Playwright MCP may save to its own output folder. After saving, check the file is at the
  path above and move it if not. Don't paste screenshots into chat; read them from disk.

## Code layout
- src/components/<Section>/ per page section; shared pieces in src/components/ui/
- src/content/projects/ and src/content/experience/: one file per entry
- src/data/site.ts (name, links), src/data/tech.ts (stack), src/data/github.json (generated)
- Tokens only in src/styles/tokens.css + the Tailwind theme. No raw hex values in components.
- Zero client JS by default; interactions are small vanilla <script> blocks in components.
