# Editing the site with Pages CMS

Every piece of content on the site (your name and links, projects, technologies, roles, education,
section headings, the resume) is editable in [Pages CMS](https://pagescms.org). Pages CMS is a form editor for
files in this repo: each save is a commit to GitHub. Saves go to the `drafts` branch, and the **Publish**
button in the sidebar sends them all to the live site at once (Editing and publishing, below). There is no database and
nothing runs in the browser. Design (colors, fonts, spacing, layout, motion) stays
in code.

What the CMS edits:

| CMS entry | File(s) | Shows up |
|---|---|---|
| Settings | `src/content/settings/site.yml` | Header, hero, Contact, footer, search and link-preview text, /resume.pdf |
| Projects | `src/content/projects/<title>.yml` | Project cards, View all projects, /projects |
| Technologies | `src/content/technologies/<name>.yml` | Tech stack chips; the tags on projects (roles list them too, not shown) |
| Tech groups | `src/content/tech-groups/<name>.yml` | The Tech stack's groups: their headings, order and visibility |
| Experience | `src/content/experience/<org>-<role>.yml` | Experience timeline |
| Education | `src/content/education/<school>.yml` | Education tile |
| Sections | `src/content/settings/sections.yml` | Which sections show, their headings, the nav labels |
| Images (media) | `src/assets/media/` | Photo, project images, logos, link-preview image |
| Documents (media) | `src/assets/documents/` | The resume PDF |

The forms are defined in `.pages.yml`; the rules each field must follow are in
`src/content.config.ts`.

A new entry has no file name to type: the first save names the file from the fields in the table
above, in lowercase with hyphens ("Spring Boot" becomes `spring-boot.yml`, "Next.js" `nextjs.yml`).
If that name is taken, the CMS adds `-1`. The file keeps its first name when you edit the entry later.

## Signing in (once)

1. Go to [app.pagescms.org](https://app.pagescms.org) and choose **Sign in with GitHub**, as
   Aarush-Pen.
2. Install the Pages CMS GitHub App when it asks (or from the repository list). On GitHub's install
   page pick your account, then **Only select repositories** and choose **Aarush-Pen/Portfolio**.
   Don't pick "All repositories": the app needs write access, and only to this repo. You can change
   this later at github.com/settings/installations (Pages CMS, Configure).
3. Back in Pages CMS, open **Aarush-Pen/Portfolio**. It opens on the `main` branch, with the seven
   entries above in the sidebar plus **Images** and **Documents**. Switch to `drafts` (repository
   menu at the top of the sidebar) and bookmark
   [app.pagescms.org/Aarush-Pen/Portfolio/drafts](https://app.pagescms.org/Aarush-Pen/Portfolio/drafts)
   to open there from now on.

## Editing and publishing

Edit on the `drafts` branch (the bookmark above, or pick `drafts` in the repository menu at the top
of the sidebar). Edit a form and press **Save**. Pages CMS commits it to `drafts` with a message like
`content: update src/content/projects/project-one.yml`. The save is stored on GitHub right away, so
you can move between entries and sections, close the tab, or carry on from another computer without
losing anything. Vercel doesn't build `drafts` (`vercel.json`), so saving costs no deploys and
nothing goes live yet.

When everything is ready, press **Publish** in the sidebar and confirm. Pages CMS runs
`.github/workflows/publish-drafts.yml` and shows the run's progress. It:
1. builds the site from everything saved on `drafts`, with the same checks Vercel runs;
2. if the build passes, moves it all into `main`, and Vercel deploys that once to
   www.aarushpenmetsa.com;
3. if the build fails, publishes nothing. The live site keeps its current version, and the run names
   the file and the field to fix (When a build fails, below).

Open the run for the details: it lists the files it published, or the problems it found. If there was
nothing new, it says "Nothing to publish" and nothing is deployed. After a publish `drafts` matches
`main` again, ready for the next round. The same workflow can also be run from GitHub (Actions,
Publish drafts, Run workflow).

The first time you press Publish, Pages CMS may ask you to approve its GitHub App's permission to
run workflows (Actions: read and write). Approve it at github.com/settings/installations (Pages CMS,
Configure) if the button reports a permissions error.

Code changes merged into `main` are copied into `drafts` automatically
(`.github/workflows/sync-drafts.yml`), so the forms on `drafts` are always current.

Saving on `main` itself still works the old way: every save goes live on its own, one deploy each,
with no check first. Vercel limits how many deploys it runs, so edit on `drafts`. The Publish button
shows on `main` too, but it only ever publishes `drafts`.

**If Publish fails with "both changed the same lines"**, the same file was saved differently on `main`
and on `drafts`. The error names the files. On GitHub, open a pull request from `drafts` into `main`
(Pull requests, New pull request, base `main`, compare `drafts`), press **Resolve conflicts**, keep
the version you want, and then merge the pull request. Merging it publishes.

**Previews.** `drafts` has no Vercel preview. To see drafts before publishing, run the site locally
on that branch (`git checkout drafts && npm run dev`). Or use a branch of your own: open the
repository menu, choose **Manage branches**, type a new branch name and press **Create**. Edit there,
and Vercel builds a preview of that branch at `portfolio-git-<branch>-aarushpenmetsa.vercel.app` (it
asks you to log in to Vercel). Every save there is a preview build, so keep those for small checks.
Preview builds include **/preview/logos** for checking logo crops and **/preview/colors** for picking
project colors, which production doesn't have. When you're happy, merge the branch into `main` on
GitHub.

## How long until the site updates

Publishing takes about a minute (most of it installing and test-building the site). Vercel then
starts building within seconds, and its build takes about 15 seconds (10-13 s measured on this repo).
Expect the changes on www.aarushpenmetsa.com within about two minutes of pressing Publish (or one
minute of pressing Save, on `main`). If you still see the old version, reload without the cache (Cmd+Shift+R).

Two things refresh on their own schedule:
- **GitHub stars and the Activity calendar** are fetched while the site builds, so they update on the
  next build: any publish, or the daily rebuild at 10:17 UTC (6:17 am in Virginia in summer, 5:17
  am in winter). The "Updated" line under the calendar shows the date of the data on the live site.
- **Link previews** (LinkedIn, Slack, iMessage) cache the image and text for days. LinkedIn's
  [Post Inspector](https://www.linkedin.com/post-inspector/) refreshes its copy.

## When a build fails

A failed build never breaks the site: www.aarushpenmetsa.com keeps showing the last version that
built. The failed change just doesn't go live until it's fixed.

Publish builds first, so content problems stop there and never reach Vercel. The run in Pages CMS
shows as failed. Open it (it links to GitHub): the summary at the top says "Nothing was published"
and lists each problem. A save made straight on `main` has no check first, so there a problem shows
up as a failed Vercel deployment instead: the commit gets a red ✗ on GitHub, and Vercel's dashboard
lists it as Error (Vercel, portfolio, Deployments, the failed one, Build Logs). Either way the message
names the file and the field, for example:

```
cms:check found 1 problem:
  - src/content/projects/project-one.yml → technologies: "python.yml" doesn't exist in src/content/technologies/ (deleted or renamed?).
```

```
[InvalidContentEntryDataError] projects → project-one data does not match collection schema.
  summary: Keep the summary to 140 characters or fewer
  imageAlt: Required: this field is empty or missing.
```

Fix that field in Pages CMS on `drafts`, save, and press Publish again.

Common causes:

| Message | Fix |
|---|---|
| `Required: this field is empty or missing.` | Fill in the field (they're marked required in the form). |
| `Add a link note ...` | A project's GitHub or demo button is off or has no URL: write one line on why in Missing link note. |
| `... doesn't exist in src/content/technologies/` | A project or role lists a technology that was deleted. Pick its technologies again. |
| `PyTorch is in the group "machine-learning.yml", which doesn't exist ...` | That tech group was deleted while technologies were still in it (one line per technology). Open each one in Technologies and pick another group, or create the group again. |
| `Add an end month, or turn on "Current role"` | A role has neither. |
| `Write the GPA as your GPA, a slash and the scale` / `The GPA is higher than its scale` | Education's GPA: write it like `3.85/4.0`. |
| `Background crop ...` / `The desktop zoom must be from 50 to 500` | Education's Background crop: copy the line from Background preview again. |
| `... doesn't exist ... Upload it again.` | An image or the resume points at a file that's gone (deleted from Images or Documents). |
| `Unknown field ...` / `isn't a field in .pages.yml` | Someone edited the file by hand. Remove or rename that line. |
| `... isn't a color: write # and six hex digits` | A project's Accent hex, Shimmer start hex or Shimmer end hex: write it like `#ff5a36`. |
| `... is Custom hex, but ... hex is empty` | Fill in that hex field, or pick another color. |

The build also prints warnings that don't stop it: a metric longer than 60 characters (over about two
lines), a technology with no logo, a "Show GitHub stars"
toggle on without a repo URL, a repo whose stars couldn't be read, a project color the build had to
lighten (see Project colors), two tech groups with the same name. A hidden tech group prints a note
listing the technologies it leaves out of the Tech stack.

## Fields

Required fields are marked in the forms. "Lower numbers show first" fields work like page numbers:
use steps of 10 (10, 20, 30) so a new item can go between two others (15). New entries default to
999, the end.

### Settings

| Field | What it does |
|---|---|
| Name | Your full name: header, hero, page titles, footer, the footer wordmark (your first name, as wide as the page column). |
| Title | Your role, e.g. Software Engineer. The role line under your name, page titles, search data. |
| Affiliation | After the title in the role line: "Software Engineer · UVA '28". Empty: the title alone. |
| Location | Under your name, after a map pin. Empty hides the line. |
| One-liner | The sentence under the role line. Also the default link-preview alt text. |
| Bio | 2-3 sentences. Not shown on the page: search engines read it (the Person structured data). |
| SEO description | The description in search results and link previews, 160 characters at most. |
| Photo | The hero photo, a rounded portrait (images below). |
| Photo alt text | Usually empty: your name sits right beside the photo. |
| Email | The address the copy-email buttons show and copy (hero, Contact, mobile menu). |
| GitHub username | Profile links ("View all repos", GitHub buttons) and whose Activity calendar shows. |
| LinkedIn URL | The LinkedIn buttons. |
| Resume (PDF) | Served at /resume.pdf, whatever the file is called; saved copies are named in `vercel.json` (below). |
| Link preview image | The picture in link previews, cropped to 1200 x 630. PNG, JPG or WebP. |
| Link preview alt text | Describes that picture. Empty: "<name>, <role line>. <one-liner>", which describes the default image. |
| Footer text | After "© <year> <name> · " in the footer. Links are written `[label](https://...)`. |
| Footer credits | The footer's second, smaller line, with `[label](https://...)` links. Empty hides it. |

### Projects

| Field | What it does |
|---|---|
| Title | The card's heading. Also names the file when the project is created. |
| Summary | One line on what it is and why, 140 characters at most. |
| Your role | Under the title, e.g. "Solo" or "Backend lead, team of 3". |
| Start | The month you started. Shown after Your role: "Solo, full-stack · Dec 2025 – Present". Empty: no dates show. |
| End | The month you finished. Empty for a one-month project ("Dec 2025") or while Current is on. |
| Current | Still working on it: shows "Present" and ignores End. Dates never change the order (Featured order and All-projects order do). |
| Image | Any size or shape; upload at least 1600 px wide (images below). |
| Image alt text | Required. Describes the image for screen readers. |
| Image focus | Center, Top or Bottom: the part kept when the image is cropped to the card's 16:10 frame (and each phone screen's). The Browser frame always shows a screenshot from the top. |
| Image frame | How the card shows the image; the image box stays 16:10 either way. None: edge to edge. Browser: in a browser window with the live demo's address in its bar. Phone: in a phone outline, with the More images beside it. What to upload: below. |
| More images | Phone frame only: up to 2 more phone screenshots. With 3 screens the Image is the middle one, a little larger and in front. Ignored by the other frames. The Image alt text should describe all the screens. |
| Technologies used | 1-6 technologies, shown as tags in this order. Each tag on the featured cards also opens View all projects filtered by that technology. New technologies are added under Technologies first. |
| GitHub URL | The repo. Used by the GitHub button and the stars. |
| Show GitHub link | The GitHub button shows when this is on and the URL is filled. |
| Show GitHub stars | The star count beside the title shows when this is on and the GitHub URL is a repo (`https://github.com/owner/repo`), whether or not the GitHub button shows. Counts are fetched at build time, never typed in; the build warns if this is on without a repo URL. |
| Live demo URL | The live site. |
| Show live demo link | The Live demo button shows when this is on and the URL is filled. |
| Missing link note | Required whenever a button doesn't show: one line on why ("No live demo: it needs a local GPU."). Shown after the links, on the same row; keep it short so it fits beside them. |
| Metrics | Up to 3 results under the summary, each a Text ("120 weekly active users") and an Icon. Keep each Text to 60 characters, about two lines; 40 or fewer fit on one line (the build warns over 60, without failing). Icon "Auto" picks it from the text: users/active → users, % → percentage, ms/faster/latency → speed, $ → money, hours/minutes/saved → time, downloads/installs → downloads, anything else → other. |
| Featured | In the Projects section, which shows only the featured projects, by Featured order, 4 at most (if none is featured, the first 4 in All-projects order). Every visible project is in View all projects either way. Picking a technology opens View all projects with the projects built with it first. |
| Featured order | Position in the Projects section. Empty: uses the all-projects order. |
| All-projects order | Position in View all projects and on /projects. |
| Visible | Off hides the project everywhere. |
| Accent | The card's color: its glow, hover ring and tags. Default Auto: match cover image. See Project colors below. |
| Accent hex | Only with Accent set to Custom hex: `#` and six hex digits, e.g. `#ff5a36`. |
| Shimmer start / Shimmer end | Colors of the title animation when this card is hovered. Defaults Match accent → Image color 3. |
| Shimmer start hex / Shimmer end hex | Only with that field set to Custom hex, like Accent hex. |

### Project colors

Each project picks three colors: **Accent** (the card's glow, hover ring and tags) and **Shimmer start**
and **Shimmer end** (the band that sweeps through the title when the card is hovered). Each dropdown
offers, in this order:

- **Auto: match cover image**: the most vibrant color in the project's image. New projects start here,
  so a card matches its screenshot without any choice. Change the image and the color follows.
- **Match accent** (shimmer only): whatever the accent turned out to be.
- **Image color 1 to 5**: five colors the build finds in the image: 1 most vibrant (what Auto uses),
  2 dominant (the color covering the most of it), 3 light vibrant, 4 dark vibrant, 5 muted. Use these
  when Auto picks the wrong one.
- **A preset by name**: 18 tuned colors (Violet, Indigo, Blue, Sky, Ice, Cyan, Teal, Aqua, Mint, Lime,
  Sunflower, Amber, Orange, Coral, Rose, Pink, Orchid, Lavender). They never change with the image and
  always read well, so they're the safe pick.
- **Custom hex**: any color you type in the matching hex field (`#` and six hex digits, e.g. `#ff5a36`).

How to pick: open **/preview/colors** on a branch preview
(`portfolio-git-<branch>-aarushpenmetsa.vercel.app/preview/colors`, see Previews under Editing and publishing) or with
`npm run dev` (`localhost:4321/preview/colors`). For every project it shows the image, its five numbered
image colors, the three colors the card uses now and a live card you can hover; then every preset by
name. Make the change on a branch, check the page, then merge. Production doesn't build this page.

Any choice is safe: the build keeps every color readable. The accent needs 3:1 against the card and the
title shimmer 4.5:1 at every moment of the sweep. A color that's too dark is lightened only as much as it
needs, keeping its hue (image colors are already lightened for the accent; /preview/colors shows them as
found → as used). When it changes a preset, an image color or a custom hex you picked, the build log says
which project and field, for example:

```
[colors] warning: "Project One" (src/content/projects/project-one.yml) Accent: Custom hex #3a1d6e is 1.26:1 on the card (needs 3); using #715aaf (3.01:1), lightened in OKLCH with its hue kept.
```

That's a note, not an error: the site builds with the lighter color. Pick a lighter color to make it go
away. Auto and Match accent are adjusted quietly (they mean "this hue, as light as it needs").

### Technologies

| Field | What it does |
|---|---|
| Name | The chip's text, e.g. PostgreSQL. The logo is found from it (below). Renaming here is safe. |
| Descriptor | 2-4 words, e.g. "Relational database". Kept with the entry; the current chips don't show it. |
| Group | The group it shows under in the Tech stack, picked from Tech groups. Add or rename groups there. |
| Icon override | Empty: the logo is found from the name. Otherwise a slug from [simpleicons.org](https://simpleicons.org) (e.g. `springboot`) or `devicon:<name>` from [devicon.dev](https://devicon.dev) (e.g. `devicon:spring`). |
| Visible | Shows the chip in the Tech stack (when its group is visible too). Projects and roles that use it list it either way. |
| Order | Position in its group. Equal numbers sort by name. |

How the logo is found: at build time the name is looked up in [Devicon](https://devicon.dev)
(full-color logos) and then in [Simple Icons](https://simpleicons.org) (one-color brand logos), so
adding "PostgreSQL" just works. Near spellings match too (Vue → Vue.js, HTML → HTML5, Postgres →
PostgreSQL). With no match the chip shows a plain `</>` glyph and the build warns; set an icon
override then. Logos too dark for the chip get a small white plate automatically. Chips that a
visible project uses link to those projects. `npm run icons:check` lists every technology and the
logo it resolves to.

Projects and roles refer to a technology by its file name (`postgresql.yml`), which is why the CMS
doesn't offer renaming the file (change the Name instead). Deleting a technology that a project or
role still lists fails the build until you remove it from them.

### Tech groups

The Tech stack shows one heading per group, each with its technologies' chips. Each group is a file:

| Field | What it does |
|---|---|
| Name | The heading, e.g. Frameworks. Renaming is safe: its technologies stay in it. |
| Description | What belongs in the group, as a note for you. Only the CMS shows it. |
| Order | Position among the groups, lower first (Languages 10, Frameworks 20, Developer Tools 30). Equal numbers sort by name. |
| Visible | Off hides the group and its chips from the Tech stack. |

A group with no visible technologies isn't shown, so an empty group never leaves a bare heading.

- **Add a group**: add an entry in Tech groups. Give it a Name, and an Order between the two groups it
  goes between (25 goes between 20 and 30). Then open each technology that belongs in it (Technologies)
  and pick it as the Group. It appears once a visible technology is in it.
- **Rename a group**: change its Name and save. The file keeps its first name (the CMS doesn't rename
  files, as with technologies), so nothing that points at it breaks.
- **Reorder groups**: change their Order numbers. The list in Tech groups is sorted the same way.
- **Hide a group**: turn Visible off. Its chips leave the Tech stack, but projects still show those
  technologies as tags, and the tags still open View all projects with it first. The build log lists what it hid:

  ```
  cms:check note: the tech group "Developer Tools" (src/content/tech-groups/developer-tools.yml) is hidden, so the Tech stack leaves out Git, Docker, PostgreSQL. Projects that use them still tag them.
  ```

- **Remove a group**: first move its technologies out. Open each one in Technologies and pick another
  Group (the Technologies list has a group column). Then delete the group in Tech groups. If a
  technology is still in it, the build fails and names each one, and the live site keeps the last good
  version until you pick a group for them:

  ```
  cms:check found 1 problem:
    - src/content/technologies/pytorch.yml → group: PyTorch is in the group "machine-learning.yml", which doesn't exist in src/content/tech-groups/ (deleted?). Open PyTorch in Technologies and pick another group.
  ```

Two groups with the same name build fine but print a warning, since the Tech stack would show the same
heading twice.

### Experience

| Field | What it does |
|---|---|
| Role | Your title in the role (the entry's heading). |
| Organization | Under the role. |
| Location | After the organization. Empty hides it. |
| Start | The month you started (only month and year show). |
| End | The month you finished. Empty while Current role is on. |
| Current role | Shows "<start> – Present" and ignores End. |
| Bullets | 1-3 impact bullets, with a number where possible. |
| Technologies | For the record: not shown on the page (since polish 2j only projects show tech tags). |
| Visible | Off hides the role. |
| Order | Lower first; equal numbers go newest first (current roles, then the latest end). Leave 999 for date order. |
| Logo, Logo fit, zoom, offsets, background | The organization's logo in place of the timeline dot (logos below). |

### Education

| Field | What it does |
|---|---|
| School | Bold, under the degree. |
| Degree | The tile's heading, e.g. "B.S. in Computer Science". |
| Location | After the school. Empty hides it. |
| Expected graduation | Shows "Expected May 2028" until that month has passed, then "May 2028". |
| Relevant coursework | Course names for the "Relevant coursework" line. Empty hides it. |
| GPA | Optional: your GPA, a slash and the scale, e.g. `3.85/4.0`. Shown after the graduation date as "GPA 3.85/4.0" (screen readers hear "3.85 out of 4.0"). The build stops with a message if it isn't written that way or the GPA is above the scale. Empty hides it. |
| Honors | Optional: short honors after the GPA, e.g. Dean's List, one per row (a few words each). Empty rows are dropped; empty hides them. |
| Background photo | Optional: a photo behind the card, at least 1200 px wide, not SVG. Empty: the plain card. |
| Background preview | The card as the site shows it, to place the photo on (below). |
| Background crop | The result: one line with the photo's place, blur and darkness. Empty: the whole photo, centered. |
| Visible, Order | As for roles. |
| Logo fields | Optional: a logo left of the degree (logos below). |

**Placing the background photo.** Background preview shows the site's real card twice: as it is on computers and tablets
(704 x 138 px) and on phones (358 x 283). Each has its own crop.

1. Drag the photo on a card, or use its Zoom, Left / right and Up / down sliders. Blur and Darkness are for both cards. Keep
   Darkness at about 55 or more with the Rotunda photo, or the text gets hard to read over its lit windows.
2. Press **Copy**, click into Background crop right below, select what's there and paste.
3. Save.

Pages CMS doesn't let a page it shows fill in its fields, which is why the line is copied by hand.

- The preview opens with the photo and crop that are live. To go on from a crop you saved but haven't published, paste its line
  into the preview's Crop box.
- To try a new photo first, press **Try another photo** in the preview. Nothing is uploaded: once you like it, choose the same file in
  Background photo.
- If the preview was deleted from the field, paste `https://www.aarushpenmetsa.com/cms/education/` into it and choose **Embed**.
- With more than one degree, the preview always shows the first.
- The line can be edited by hand too: zoom is the photo's height in % of the card's; x and y move it in % of the card (+ is right
  and down); blur is in px; dark is in %.

### Sections

The hero always shows. Each other section has:

| Field | What it does |
|---|---|
| Show this section | Off hides the section. Experience, Projects and Tech stack also lose their link in the header and the mobile menu. Hiding Projects also stops the tech chips from linking and drops "See projects" from the 404 page. |
| Eyebrow | The small colored line above the heading. Empty: none. |
| Heading | The section's heading. |
| Nav label | Experience, Projects and Tech stack: the link text in the header and menu. |
| Text | Contact: the line under the heading. |

## Images

Uploads go to `src/assets/media/` (Images in the sidebar), inside the site's source, so the build
resizes them. File names are made safe on upload ("My Screenshot.PNG" becomes
`my-screenshot.png`). PNG, JPG, WebP, AVIF and SVG are accepted, except where noted.

- **Project images**: upload at least 1600 px wide, any shape. The build crops each to the card's
  16:10 frame around the Image focus, then writes AVIF and WebP (with the original format as a
  fallback) at 360, 720 and 1080 px; browsers download the smallest that fits. An image smaller
  than that isn't enlarged at build time; the browser crops it the same way, but it will look soft.
  SVGs are used as they are. What to upload depends on the Image frame:
  - None: a 16:10 image, 1600 x 1000 or larger (anything else is cropped to it).
  - Browser: a desktop screenshot of the site without the browser's own toolbar, about 2:1 (e.g. 2880 x
    1440, a 1440 x 720 window at 2x). The window shows it from the top, cropped to 2:1; files at 320, 640
    and 960 px.
  - Phone: portrait phone screenshots (e.g. 1179 x 2556 from an iPhone), the Image and up to 2 More
    images. Each is cropped to the screen (about 9:20.5) around the Image focus; files at 160, 320 and
    480 px. Screenshots with the status bar look most like a phone.
- **Photo**: a rounded portrait, 240 x 256 px on a desktop and a 112-128 px square on phones and tablets. It's cropped to
  6:7 from the center, files at 1x-3x. Use a 6:7 portrait at least 720 x 840 px, with your face in the middle: the phone
  crop takes another 7% off the top and the bottom.
- **Link preview image**: cropped to 1200 x 630 from the center. Not SVG (link previews don't read it).
  The default is a screenshot of /preview/og (`src/previews/og.astro` says how to regenerate it).
- **Logos**: PNG, JPG or WebP, 256 px or more, not SVG. See below.
- **Education background**: a wide photo, 1200 px or more, not SVG. One WebP file, 1200 px wide. The photo there now is
  [Rotunda-dusk.jpg](https://commons.wikimedia.org/wiki/File:Rotunda-dusk.jpg) by Todd Vance, March 25, 2007,
  [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), resized. That license asks for a credit wherever it's shown.

Every image has explicit dimensions, so nothing shifts while the page loads.

## Logos (Experience and Education)

A logo sits in a small circle beside the title. **Logo fit** decides how it's placed:

- **Auto** (the default) looks at the image's edges. A transparent edge is trimmed; an edge of one
  solid color is trimmed and that color fills the circle; a busy edge (a photo, a gradient) isn't
  trimmed and the image covers the circle. What's left is centered and scaled so its farthest
  pixel sits 10% inside the circle: round marks fill it, square marks fit by their corners, wide
  wordmarks by their width. Zoom and offsets are ignored.
- **Manual** places the image as uploaded, untrimmed: **zoom** 100 means the image's longer side
  matches the circle (50-300), **offset X/Y** move it by a percent of the circle (-50 to 50; + is
  right or down).

**Logo background** is the plate behind it: Auto (white when the image has transparency, none
otherwise), White, Dark or None.

Check the crop at **/preview/logos** on a Vercel preview (a branch, see Previews under Editing and publishing) or with
`npm run dev`: it shows every logo at actual size and at 4x with the circle drawn over it, plus the
numbers Auto chose, which make a good starting point for Manual.

## Replacing the resume

1. Settings, **Resume (PDF)**: upload the new PDF (or pick one already in Documents) and Save.
2. About a minute later www.aarushpenmetsa.com/resume.pdf serves the new file, whatever it's called.
   Every Resume button links there, so nothing else changes.

A saved or downloaded copy is called **Aarush-Penmetsa-Resume.pdf**, whatever the uploaded file is
called. That name isn't in Pages CMS: it's the `Content-Disposition` header for /resume.pdf in
`vercel.json` (change it there, in a commit).

Older PDFs stay in Documents until you delete them there. Don't delete the one Settings points at:
the build fails until you pick another.

## GitHub stars and activity

`scripts/fetch-github.mjs` runs before every build. With `GITHUB_TOKEN` set (in `.env` locally, in
Vercel's environment variables for Production and Preview) it fetches the Activity calendar and
the star count of every project's repo into `src/data/github.json`. If GitHub can't be reached it
keeps the last good data; a repo that can't be read (renamed, private, deleted) keeps its last good
count. Without a token, Vercel builds use `src/data/github.seed.json`, a snapshot with no star
counts, so no stars show until the token is set.

## For developers

- `npm run cms:check` (also the first step of `npm run build`): fails when `.pages.yml` and the code
  disagree (select options, references, fields Pages CMS doesn't know, missing media). See the
  comment at the top of `scripts/cms-check.mjs`.
- `npm run icons:check`: every technology and the logo it resolves to; exits 1 if one has no logo.
- `npm run colors` (also in `npm run build`): writes each project image's five colors to
  `src/data/image-colors.json` (git-ignored); the site extracts them itself when that file is missing or
  older than the image. Presets are the `--color-project-*` tokens in `src/styles/tokens.css`: adding one
  there and to the three dropdowns in `.pages.yml` (cms:check says what's missing) is all it takes;
  DESIGN.md 8.37 has the rules.
- Adding a field: add it to the schema in `src/content.config.ts` and to `.pages.yml` (same name),
  then to the content files that need it. Schemas are strict, so a file with a field the schema
  doesn't know fails the build; cms:check fails on a field `.pages.yml` doesn't know.
- A new select: add its source list to `selectSources` in `scripts/cms-check.mjs`.
- Media paths in content are relative to the file (`../../assets/media/...`), which is what Pages CMS
  writes for the media `output` in `.pages.yml`; every content folder sits at the same depth, so the
  same path works from each.
