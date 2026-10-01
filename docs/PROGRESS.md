# Progress

## Milestones
- [x] 0-1 Research and design spec (docs/design-spec)
- [ ] 2 Scaffold, tokens, first deploy (feat/scaffold)
- [ ] 3 Nav and hero (feat/hero)
- [ ] 4 Projects (feat/projects)
- [ ] 5 Experience and education (feat/experience)
- [ ] 6 Tech stack grid (feat/tech-stack)
- [ ] 7 GitHub activity (feat/github)
- [ ] 8 Contact, footer, SEO (feat/contact-seo)
- [ ] 9 Interactions and motion (feat/interactions)
- [ ] 10 GitHub data refresh (chore/github-refresh)
- [ ] 11 QA loop and launch (chore/qa)

## Decisions
(date - decision - why)
- 2026-10-01 - Reference captures use Chromium (Playwright MCP + Chrome), not WebKit - the MCP
  defaults to Chrome and the cached WebKit build didn't match; Safari is re-checked in M11.
- 2026-10-01 - Section order: Header, Hero, Projects, Experience & Education, Tech stack, GitHub
  activity, Contact, Footer - site 1 puts Projects ~1.6 screens down; the checklist needs them
  one scroll away.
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
- 2026-10-01 - Tech cards are static (no hover) and use 2 columns on phones - they aren't links;
  2 columns halves the scroll length.
- 2026-10-01 - GitHub data from the official GraphQL API at build time; github.json git-ignored,
  seed is a committed real snapshot - no third-party API, no client fetch, never fails the build.

## Open questions for Aarush
- Hero one-liner: pick option 1 or 2 in DESIGN.md section 4 (or write your own).
- Degree and major for the Education entry (BRIEF says FILL IN).
- Status line wording: "Open to SWE internships" OK? Which term (Summer 2027)?
- Experience entries, or keep 2 placeholders?
- Tech stack list per group (Languages / Frontend / Backend / Tools), or a placeholder set?
- Hero avatar photo: yes (72 px) or no?
- Keep the decorative "Aarush" footer wordmark, or drop it?
- Dark only for v1, or do you want a light theme later?

## Still placeholder
- Bio
- Projects (4)
- Experience
- public/resume.pdf
- Photos and project images
