# Portfolio brief

## Goal
A minimal, polished, recruiter-friendly portfolio for Aarush Penmetsa, Software Engineer,
UVA class of 2028. A recruiter should know what I do within 5 seconds and reach my projects,
GitHub and resume in one click.

## References and their jobs
1. https://prasoon-mahawar.dev/ is the BASE: overall layout, section structure, spacing,
   type scale, content density, and its GitHub integration.
   IGNORE: the "fun side" section, YouTube links, blog links.
2. https://andrijaweb.vercel.app/ is for the TECH STACK SECTION only: a static grid of cards,
   each with a logo, the technology name and a 2-4 word descriptor. No scrolling marquee.
   (M6: after the first preview I switched to compact chips, a full-color logo and the name, no
   descriptor. See docs/PROGRESS.md.)
   IGNORE everything else, including testimonials and client avatars.
3. https://www.thegr8binil.me/ is for the COLOR PALETTE and MICRO-INTERACTIONS (hover states,
   transitions, cursor and scroll effects, button feedback).
   IGNORE its layout, long copy and keyword-heavy metadata.

Tie-breakers: layout, density and copy length -> site 1. Color and motion -> site 3.
If a site-3 effect would slow the page or pull focus from the content, drop it and tell me.
The references set the style; the frontend-design skill polishes within it, it does not replace it.

Never copy any reference's text, images, logos, illustrations, videos or bundled JS.
Tech logos come from an open-licensed set (Simple Icons or Devicon), not from site 2.

## My content
- Name: Aarush Penmetsa
- Title: Software Engineer
- Location: Virginia (hero, under the name, after a map pin; it replaced the "open to internships"
  status line in polish 1)
- Hero one-liner: [FILL IN, e.g. "CS student at UVA building full-stack and ML projects".
  If left blank, propose 2 options.]
- Education: University of Virginia, [FILL IN degree/major], expected May 2028
- Bio: 2-3 sentence placeholder, marked TODO
- Experience: [FILL IN roles, or "2 placeholder entries"]
  Each entry (role or education) can show its organization's logo in a circle next to the title,
  in place of the timeline dot. Flat fields, so the Pages CMS form can edit them (M10b):
  - `logo`: PNG, JPG or WebP in src/assets/logos/, as `../../assets/logos/<file>` (not SVG: export
    a PNG, 256 px or more). Optional; no logo keeps the dot. Decorative (alt=""): the org name next
    to it is the text.
  - `logoFit`: `auto` (default) trims empty or single-color borders, centers the logo and fits it
    inside the circle with even padding. `manual` uses the three numbers below instead.
  - `logoZoom`: 50-300, default 100 (manual only). 100 = the image's longer side matches the
    circle's width; 200 = twice as big.
  - `logoOffsetX`, `logoOffsetY`: -50 to 50, default 0 (manual only). Moves the image by a percent
    of the circle's width; + is right / down.
  - `logoBackground`: `auto` (default: white behind logos with transparency, none otherwise),
    `white`, `dark` or `none`.
  Check crops at /preview/logos on a local or Vercel preview build (never built in production).
- Projects: 4 placeholders. Each has a title, a one-line what-and-why, tech tags, GitHub URL,
  live demo URL, image, and up to three metrics (M10a; it was one optional impact line), each with a
  number where possible. Simple fields, so the Pages CMS form can edit them (M10b):
  - `metrics`: a list of 0-3 rows; a row left empty is skipped.
    - `text`: what the card shows, e.g. "120 weekly active users" or "40% faster load time".
    - `type`: the icon. `auto` (the default, also when empty) picks it from the text at build time:
      users/active/MAU/DAU -> users; % -> percent; ms/faster/latency -> speed; $ -> money;
      hours/minutes/saved -> time; downloads/installs -> downloads; anything else -> other. Or set
      it: `users` (a green live dot), `percent` (trending-up arrow), `speed` (lightning bolt), `time`
      (clock), `money` (dollar sign), `downloads` (download arrow), `other` (small bar chart). An explicit type always wins. The users dot pulses only while the
      card is hovered or focused.
  - `stars`: the repo's GitHub stars, a whole number (e.g. 1200). Shown small and grey on the right of
    the title row as "1.2k" and a star; empty or 0 shows nothing. (GitHub stars were a metric at
    first; the metrics have no stars type any more.) Typed by hand for now; M10 will fill it from the
    project's repo.
  Icons, screen-reader labels and the detection rules live in src/data/metric-types.ts; changing a
  type's icon is one line there.
- Tech stack: [FILL IN, grouped as Languages / Frameworks / Tools, or "placeholder set"]
- Resume: /resume.pdf (I'll add the file). Resume button in the nav and the hero.
- Email: penmetsa.aarush@gmail.com. One shared copy button (no mailto): envelope icon and the address; hover/focus expands it and reveals a copy icon; pressing it copies, animates to "Copied!" and back. Used in the hero, Contact, the footer and the mobile menu (M9).
- LinkedIn: https://www.linkedin.com/in/aarushpen/
- GitHub: https://github.com/Aarush-Pen (username Aarush-Pen)
- Images: neutral placeholders in public/placeholders/ until I add mine.

## Stack
Astro + Tailwind CSS, static output, deployed to Vercel from GitHub. Zero client JS by
default, CSS-first motion, small vanilla scripts. Ask before adding GSAP, Motion, Lenis or
any other library.

## GitHub integration
Rebuild whatever site 1's GitHub feature is (contribution graph, pinned repos, stats) with my data.
- Fetch at BUILD time using GITHUB_TOKEN from the environment. Never a PUBLIC_ variable;
  the token never reaches the browser.
- Write the result to src/data/github.json. If the API fails, keep the last good file; if there
  is none, use src/data/github.seed.json. A GitHub outage must never fail the build.
- Freshness: a daily scheduled GitHub Action calls a Vercel deploy hook (Milestone 10).

## Quality bar (every milestone)
- Semantic HTML, full keyboard access, visible focus states, WCAG AA contrast.
- Every animation respects prefers-reduced-motion.
- Responsive at 1440, 768 and 390 px with no horizontal scroll.
- Self-hosted fonts; images with explicit dimensions so nothing shifts while loading.
- SEO: title, description, Open Graph image, favicon, sitemap, canonical URL, 404 page.
- Lighthouse mobile at 95 or higher in all four categories by launch.

## Hireability checklist (refined in Milestone 1; sources in docs/DESIGN.md)
1. In 5 seconds a visitor knows who I am and what I build (name, role, one-liner above the
   fold at 390 and 1440).
2. Projects are one click from the nav; on the page they follow Experience & Education.
3. The resume opens in one click from anywhere (sticky header, hero).
4. 3-4 finished projects, not many half-done ones. Each says what it is and why, my role,
   the stack, and an outcome with a number where possible.
5. Every project has a working GitHub link and live demo, or one line saying why not.
   Links are checked before each launch.
6. Skills are backed by evidence: every listed technology appears in a project or role.
7. Experience and education scan in an F-pattern: bold title, org, dates, then 1-2 impact
   bullets.
8. GitHub activity and the pinned repos on my profile match the projects on the page.
9. Fast and solid on a phone: Lighthouse mobile >= 95, no layout shift, 44 px tap targets,
   no horizontal scroll.
10. No filler: every sentence earns its place, and contact (copy email, LinkedIn) is one
    click away.
