import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseBackdrop } from './lib/backdrop';
import { imageFocusOptions, imageFrameOptions, logoBackgroundOptions, logoFitOptions } from './data/content-options';
import { metricTypeOptions } from './data/metric-types';
import { fromSettings } from './lib/content-paths';
import { unsafeLinks } from './lib/inline-links';
import { CUSTOM, HEX_PATTERN, accentChoices, shimmerChoices } from './lib/project-colors';
import { projectPresets } from './lib/tokens';

/*
 * Every piece of content on the site lives in src/content/ as YAML, one file per entry (Pages CMS
 * edits these files; .pages.yml describes the forms). Images are in src/assets/media/, written as a
 * path from the entry (../../assets/media/...), so astro:assets resizes them. Objects are strict: a
 * misspelled or unknown field fails the build, naming the file and the field.
 */

/**
 * Build errors a content editor can act on. Astro already names the file and each field, but its own
 * messages repeat the field name and read like Zod ("expected string, received undefined"). This
 * wraps a collection's schema: it checks the entry itself and hands Astro one plain sentence per
 * problem, e.g. "**title**: Required: this field is empty or missing."
 */
function friendly<T extends z.ZodType>(schema: T) {
  return z.unknown().transform(async (data, ctx): Promise<z.output<T>> => {
    const result = await schema.safeParseAsync(data, { reportInput: true });
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      const input = (issue as { input?: unknown }).input;
      if (issue.code === 'unrecognized_keys') {
        for (const key of issue.keys) {
          ctx.addIssue({
            code: 'custom',
            path: [...issue.path, key],
            message: 'Unknown field (misspelled, or not in .pages.yml): fix the name or remove it.',
          });
        }
        continue;
      }
      const message =
        issue.code === 'invalid_type' && (input === undefined || input === null)
          ? 'Required: this field is empty or missing.'
          : issue.code === 'invalid_type'
            ? `Expected ${issue.expected}, but it's ${JSON.stringify(input)}.`
            : issue.code === 'invalid_value'
              ? `Must be one of: ${issue.values.map(String).join(', ')} (it's ${JSON.stringify(input)}).`
              : issue.message;
      ctx.addIssue({ code: 'custom', path: issue.path, message });
    }
    return z.NEVER;
  });
}

/**
 * A month, stored as ISO 8601 "YYYY-MM" (Pages CMS's date field writes that format). Kept as a string
 * so dates never shift with the time zone; src/lib/dates.ts formats them at build time. A full date
 * typed by hand ("2026-05-14", which YAML may read as a Date) is cut to its month.
 */
const month = z.preprocess(
  (value) =>
    value instanceof Date
      ? value.toISOString().slice(0, 7)
      : typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())
        ? value.trim().slice(0, 7)
        : value,
  z.string().trim().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Pick a month (stored as YYYY-MM, e.g. 2026-05)'),
);

/**
 * A form field left empty (Pages CMS may write '' or null) counts as not set, so the default
 * applies instead of failing the build.
 */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema);

/** A custom project color (polish 2g): # and six hex digits, e.g. #ff5a36. */
const hex = z.string().regex(HEX_PATTERN, 'Write the color as # and six hex digits, e.g. #ff5a36');

/** A color field set to "Custom hex" needs its hex field filled. */
const customHex = (label: string, field: string) => ({
  message: `${label} is "Custom hex": fill in ${label} hex (# and six hex digits, e.g. #ff5a36), or pick another ${label}`,
  path: [field],
});

/**
 * A project's results (DESIGN.md 4.4): 0-3 short lines, a number where possible. `type` picks the
 * icon; `auto` (or empty) detects it from the text at build time (src/data/metric-types.ts). A row
 * left empty in a form (no text) is dropped instead of failing the build.
 */
const metrics = z.preprocess(
  (list) =>
    Array.isArray(list)
      ? list.filter((row) => row !== null && typeof row === 'object' && String(row.text ?? '').trim() !== '')
      : list === '' || list === null
        ? undefined
        : list,
  z
    .array(
      z.object({
        /** What the card shows, e.g. "120 weekly active users" or "40% faster load time". */
        text: z.coerce.string().trim(),
        type: blank(z.enum(metricTypeOptions).default('auto')),
      }),
    )
    .max(3, 'At most 3 metrics')
    .default([]),
);

/** A web link: https (or http) only, so a typo or a javascript: URL can't become a link. */
const webUrl = z.url({ protocol: /^https?$/, error: 'Use a full link starting with https://' });

const projects = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/projects' }),
  schema: ({ image }) =>
    friendly(
      z
        .object({
          title: z.string().trim().min(1),
          /** One line: what it is and why it exists. */
          summary: z.string().trim().min(1).max(140, 'Keep the summary to 140 characters or fewer'),
          /** My part in it, e.g. "Solo" or "Backend lead, team of 3". */
          role: blank(z.string().trim().optional()),
          /** When it was built, after the role: "Dec 2025 – Present". Empty: no dates show. */
          start: blank(month.optional()),
          /** Empty for a one-month project ("Dec 2025") or while it's current. */
          end: blank(month.optional()),
          /** Still working on it: "<start> – Present", and the end month is ignored. */
          current: blank(z.boolean().default(false)),
          /**
           * Any size or shape, in src/assets/media/ (../../assets/media/x.png from the entry). The build
           * crops it to 16:10 around `imageFocus` and serves AVIF and WebP at 360, 720 and 1080 px.
           */
          image: image(),
          imageAlt: z.string().trim().min(1, 'Describe the image for screen readers'),
          /** The part of the image kept when it's cropped to the card (CSS object-position too). */
          imageFocus: blank(z.enum(imageFocusOptions).default('center')),
          /**
           * How the image box shows it (DESIGN.md 4.4): none (edge to edge), browser (a browser window, the
           * screenshot from the top, the live demo's hostname in its bar) or phone (the image and moreImages
           * as phone screens). The box stays 16:10 either way.
           */
          imageFrame: blank(z.enum(imageFrameOptions).default('none')),
          /** Phone frame only: up to 2 more screens beside the image (the image is the middle one with 3). */
          moreImages: z.preprocess(
            (list) => (Array.isArray(list) ? list.filter((item) => String(item ?? '').trim() !== '') : list === '' || list === null ? undefined : list),
            z.array(image()).max(2, 'At most 2 more images').default([]),
          ),
          /** The technologies on its card, in order: entries of the technologies collection, by file name. */
          technologies: z.array(reference('technologies')).min(1).max(6, 'At most 6 technologies'),
          /** The repo (or profile) on GitHub. Its stars are fetched at build time when it's a repo. */
          github: blank(webUrl.optional()),
          /** The GitHub button shows when this is on and `github` is filled. */
          showGithub: blank(z.boolean().default(true)),
          demo: blank(webUrl.optional()),
          /** The Live demo button shows when this is on and `demo` is filled. */
          showDemo: blank(z.boolean().default(true)),
          /**
           * The repo's star count beside the title, whenever `github` is a repo URL; independent of
           * `showGithub`. The build warns when it's on and `github` isn't a repo.
           */
          showStars: blank(z.boolean().default(true)),
          /** Required when the GitHub or demo button doesn't show: one line saying why. */
          linkNote: blank(z.string().trim().optional()),
          /** Results, in a row under the summary: `text` and an optional `type` each (above). */
          metrics,
          /** Shown on the site at all (the Projects section, All projects, /projects). Empty or missing: shown. */
          visible: blank(z.boolean().default(true)),
          /**
           * In the Projects section: the featured projects by featuredOrder, four at most (the first ones by
           * allOrder when none is featured). Every visible project is in All projects (DESIGN.md 4.4). Empty
           * or missing: not featured.
           */
          featured: blank(z.boolean().default(false)),
          /** Position in the Projects section, lower first. Empty or missing: allOrder's place. */
          featuredOrder: blank(z.number().optional()),
          /** Position in All projects, lower first. Empty or missing: after the numbered ones, by title. */
          allOrder: blank(z.number().optional()),
          /**
           * Card accent: tints its glare, ring and tags (DESIGN.md 8.15, 8.37). Auto (the cover image's most
           * vibrant color), one of its five image colors, a preset from tokens.css (`--color-project-<name>`)
           * or custom (accentHex). Empty or missing: auto. Lightened at build time to 3:1 on the card.
           */
          accent: blank(z.enum(accentChoices(projectPresets)).default('auto')),
          accentHex: blank(hex.optional()),
          /**
           * The title shimmer's band, from one color to another (DESIGN.md 8.15): the accent's choices plus
           * "accent" (match it). Empty or missing: the accent -> image color 3 (light vibrant). Lightened at
           * build time so every frame of the band keeps 4.5:1.
           */
          shimmerFrom: blank(z.enum(shimmerChoices(projectPresets)).default('accent')),
          shimmerFromHex: blank(hex.optional()),
          shimmerTo: blank(z.enum(shimmerChoices(projectPresets)).default('image-3')),
          shimmerToHex: blank(hex.optional()),
        })
        .strict()
        .refine((p) => (p.showGithub && p.github && p.showDemo && p.demo) || p.linkNote, {
          message: 'Add a link note (one line on why) when the GitHub or demo button is hidden or has no URL',
          path: ['linkNote'],
        })
        .refine((p) => p.start || !(p.end || p.current), {
          message: 'Add a start month: the dates only show with one',
          path: ['start'],
        })
        .refine((p) => p.current || !p.end || !p.start || p.end >= p.start, {
          message: 'The end month is before the start month',
          path: ['end'],
        })
        .refine((p) => p.accent !== CUSTOM || p.accentHex, customHex('Accent', 'accentHex'))
        .refine((p) => p.shimmerFrom !== CUSTOM || p.shimmerFromHex, customHex('Shimmer start', 'shimmerFromHex'))
        .refine((p) => p.shimmerTo !== CUSTOM || p.shimmerToHex, customHex('Shimmer end', 'shimmerToHex')),
    ),
});

/**
 * A logo: a circle next to the title, in place of the timeline dot (DESIGN.md 4.3). Flat fields so a
 * CMS form can edit them. Decorative: the org name next to it is the text.
 */
const logoFields = (image: SchemaContext['image']) => ({
  /**
   * PNG, JPG or WebP in src/assets/media/, as a path from the entry: ../../assets/media/x.png.
   * Not SVG: Astro turns an SVG into a component with no file to read and fit.
   */
  logo: blank(
    z.preprocess((path, ctx) => {
      if (typeof path === 'string' && /\.svg$/i.test(path)) {
        ctx.addIssue({ code: 'custom', message: 'SVG logos are not supported: export a PNG' });
      }
      return path;
    }, image().optional()),
  ),
  /**
   * auto: trims empty or single-color borders, centers the logo and fits it in the circle.
   * manual: logoZoom and the offsets place the image as uploaded, untrimmed.
   */
  logoFit: blank(z.enum(logoFitOptions).default('auto')),
  /** Manual only. Percent; 100 = the image's longer side matches the circle's width. */
  logoZoom: blank(z.number().min(50).max(300).default(100)),
  /** Manual only. Moves the image by a percent of the circle's width; + is right / down. */
  logoOffsetX: blank(z.number().min(-50).max(50).default(0)),
  logoOffsetY: blank(z.number().min(-50).max(50).default(0)),
  /** Plate behind the logo. auto: white if the image has transparency, none otherwise. */
  logoBackground: blank(z.enum(logoBackgroundOptions).default('auto')),
});

/** "Lower numbers show first": a position in a list. New entries default to the end (999). */
const order = blank(z.number().default(999));

/** A role on the Experience timeline (newest first; `order` can move one up). */
const experience = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/experience' }),
  schema: ({ image }) =>
    friendly(
      z
        .object({
          role: z.string().trim().min(1),
          organization: z.string().trim().min(1),
          location: blank(z.string().trim().optional()),
          start: month,
          /** Empty while the role is current. */
          end: blank(month.optional()),
          /** Still in this role: shown as "<start> – Present", and the end date is ignored. */
          current: blank(z.boolean().default(false)),
          /** One to three impact bullets, with a number where possible. Empty rows are dropped. */
          bullets: z.preprocess(
            (list) => (Array.isArray(list) ? list.filter((item) => String(item ?? '').trim() !== '') : list),
            z.array(z.string().trim()).min(1, 'Add at least one bullet').max(3, 'At most 3 bullets'),
          ),
          /** Tech used in the role, shown as chips (hireability item 6: skills backed by evidence). */
          technologies: blank(z.array(reference('technologies')).default([])),
          /** Shown on the timeline. */
          visible: blank(z.boolean().default(true)),
          /** Lower numbers show first; equal numbers (999 by default) go newest first. */
          order,
          ...logoFields(image),
        })
        .strict()
        .refine((e) => e.current || e.end, {
          message: 'Add an end month, or turn on "Current role"',
          path: ['end'],
        })
        .refine((e) => e.current || !e.end || e.end >= e.start, {
          message: 'The end month is before the start month',
          path: ['end'],
        }),
    ),
});

/** A degree, in its own tile after the roles. */
const education = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/education' }),
  schema: ({ image }) =>
    friendly(
      z
        .object({
          school: z.string().trim().min(1),
          degree: z.string().trim().min(1),
          location: blank(z.string().trim().optional()),
          /** Shown as "Expected May 2028" until that month has passed, then "May 2028". */
          graduation: month,
          /** Course names for the optional "Relevant coursework" line. Empty rows are dropped. */
          coursework: z.preprocess(
            (list) => (Array.isArray(list) ? list.filter((item) => String(item ?? '').trim() !== '') : list === '' || list === null ? undefined : list),
            z.array(z.string().trim()).default([]),
          ),
          /**
           * Optional, after the date: "GPA 4.0/4.0". Written as the GPA, a slash and the scale; spaces
           * around the slash are dropped. Screen readers hear "4.0 out of 4.0".
           */
          gpa: blank(
            z
              .string()
              .trim()
              .transform((value) => value.replace(/\s*\/\s*/, '/'))
              .pipe(
                z
                  .string()
                  .regex(/^\d{1,2}(\.\d{1,3})?\/\d{1,2}(\.\d{1,3})?$/, 'Write the GPA as your GPA, a slash and the scale, e.g. 3.85/4.0')
                  .refine((value) => {
                    // Only once it's a GPA and a scale (the message above covers the rest).
                    const [gpa, scale] = value.split('/').map(Number);
                    return !(scale >= 0) || gpa <= scale;
                  }, 'The GPA is higher than its scale (e.g. 3.85/4.0): check the order'),
              )
              .optional(),
          ),
          /** Optional honors after the GPA, e.g. Dean's List: short strings. Empty rows are dropped. */
          honors: z.preprocess(
            (list) => (Array.isArray(list) ? list.filter((item) => String(item ?? '').trim() !== '') : list === '' || list === null ? undefined : list),
            z.array(z.string().trim()).default([]),
          ),
          /** Optional: a photo behind the tile (EducationBackdrop). Not SVG, like the logos. */
          background: blank(
            z.preprocess((path, ctx) => {
              if (typeof path === 'string' && /\.svg$/i.test(path)) {
                ctx.addIssue({ code: 'custom', message: 'Use a photo (JPG, PNG, WebP or AVIF), not an SVG' });
              }
              return path;
            }, image().optional()),
          ),
          /** Its crop, blur and darkness, as one line from the crop tool (src/lib/backdrop.ts). Empty: centered. */
          backgroundCrop: blank(
            z
              .string()
              .transform((line, ctx) => {
                const crop = parseBackdrop(line);
                if (!('error' in crop)) return crop;
                ctx.addIssue({ code: 'custom', message: crop.error });
                return z.NEVER;
              })
              .optional(),
          ),
          /** Only for the Pages CMS form: the crop tool's iframe. The site doesn't read it. */
          backgroundTool: z.unknown().optional(),
          /** Shown on the page. */
          visible: blank(z.boolean().default(true)),
          /** Lower numbers show first; equal numbers (999 by default) go newest first. */
          order,
          ...logoFields(image),
        })
        .strict(),
    ),
});

/**
 * A Tech stack group (polish 2n, DESIGN.md 4.5): a heading over the chips of the technologies in it. The
 * entry's id is its file name ("frameworks.yml"), which is what a technology's `group` stores, so
 * renaming a group (its `name`) never breaks the technologies in it.
 */
const techGroups = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/tech-groups', generateId: ({ entry }) => entry }),
  schema: friendly(
    z
      .object({
        /** The heading over its chips, e.g. "Frameworks". */
        name: z.string().trim().min(1),
        /** What belongs in the group: a note for the CMS, not shown on the page. */
        description: blank(z.string().trim().optional()),
        /** Position among the groups: lower first, ties by name. */
        order,
        /** Shown in the Tech stack. Hidden: so are its technologies there; projects still tag them. */
        visible: blank(z.boolean().default(true)),
      })
      .strict(),
  ),
});

/**
 * A technology (DESIGN.md 4.5): a chip in the Tech stack, and what projects and roles reference. The
 * entry's id is its file name ("python.yml"), which is what a Pages CMS reference field stores.
 */
const technologies = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/technologies', generateId: ({ entry }) => entry }),
  schema: friendly(
    z
      .object({
        name: z.string().trim().min(1),
        /** 2-4 words, e.g. "Relational database". Kept with the entry; the chips don't show it (M6). */
        descriptor: blank(
          z
            .string()
            .trim()
            .refine((text) => /^\S+(\s+\S+){1,3}$/.test(text), 'Use 2-4 words, e.g. "Relational database"')
            .optional(),
        ),
        /**
         * The Tech stack group it shows under: an entry of techGroups, by file name ("frameworks.yml").
         * Empty or missing reads "Required" (reference() alone says "Invalid input", or takes "" as a name).
         */
        group: blank(z.string().trim().min(1, 'Required: pick the group it shows under.')).pipe(reference('techGroups')),
        /**
         * The logo is found by name (src/lib/tech-icons.ts). This overrides it: a Simple Icons slug
         * ("springboot", simpleicons.org), or "devicon:<name>" for Devicon (devicon.dev).
         */
        icon: blank(z.string().trim().optional()),
        /** Shown in the Tech stack. Projects and roles that use it list it either way. */
        visible: blank(z.boolean().default(true)),
        /** Position in its group: lower first, ties by name. */
        order,
      })
      .strict(),
  ),
});

/** One section's toggle and headings. */
const section = {
  /** Shown on the page. Hiding a section also removes its nav link. */
  visible: blank(z.boolean().default(true)),
  /** The small colored line above the heading. Empty: none. */
  eyebrow: blank(z.string().trim().optional()),
  heading: z.string().trim().min(1),
};

/** A section the header and menu link to. */
const linkedSection = {
  ...section,
  /** Its label in the header and the mobile menu. */
  navLabel: z.string().trim().min(1),
};

/** Per-section content: src/content/settings/sections.yml, the one entry ("sections"). The hero always shows. */
const sections = defineCollection({
  loader: glob({ pattern: 'sections.yml', base: './src/content/settings' }),
  schema: friendly(
    z
      .object({
        experience: z.object(linkedSection).strict(),
        projects: z.object(linkedSection).strict(),
        /** The groups and their order are the techGroups collection's (polish 2n). */
        stack: z.object(linkedSection).strict(),
        activity: z.object(section).strict(),
        contact: z
          .object({
            ...section,
            /** The line under the heading. */
            text: z.string().trim().min(1),
          })
          .strict(),
      })
      .strict(),
  ),
});

/** The resume PDFs on disk (src/assets/documents/), so a settings path to a missing file fails here. */
const documents = Object.keys(import.meta.glob('/src/assets/documents/*.pdf'));

/** A footer line: plain text with optional [label](https://...) links (src/lib/inline-links.ts). */
const linkedLine = z
  .string()
  .trim()
  .superRefine((line, ctx) => {
    for (const href of unsafeLinks(line)) {
      ctx.addIssue({ code: 'custom', message: `"${href}" isn't a web or mail link (use https://... or mailto:...)` });
    }
  });

/** Site-wide content: src/content/settings/site.yml, the one entry ("site"). */
const settings = defineCollection({
  loader: glob({ pattern: 'site.yml', base: './src/content/settings' }),
  schema: ({ image }) =>
    friendly(
      z
        .object({
          name: z.string().trim().min(1),
          /** "Software Engineer": the role line, the page title and the search data. */
          title: z.string().trim().min(1),
          /** After the title in the role line ("Software Engineer · UVA '28"). Empty: the title alone. */
          affiliation: blank(z.string().trim().optional()),
          /** The hero's location line, after a map pin. Empty: no line. */
          location: blank(z.string().trim().optional()),
          oneLiner: z.string().trim().min(1),
          /** The meta description (search results, link previews). */
          seoDescription: z.string().trim().min(1).max(160, 'Keep the description to 160 characters or fewer'),
          /** The hero photo, a 6:7 portrait, 240 px wide at most. */
          photo: image(),
          /** Empty is fine: the name sits right next to the photo. */
          photoAlt: blank(z.string().trim().default('')),
          email: z.email(),
          /** GitHub login: profile links and the Activity calendar (scripts/fetch-github.mjs). */
          githubUsername: z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/, 'Use a GitHub username, e.g. Aarush-Pen'),
          linkedin: webUrl,
          /** 2-3 sentences. Not shown on the page: the search data's description (Person structured data). */
          bio: blank(z.string().trim().optional()),
          /**
           * The resume, a PDF in src/assets/documents/ (../../assets/documents/x.pdf). Always served at
           * /resume.pdf (src/pages/resume.pdf.ts), whatever the file is called.
           */
          resume: z
            .string()
            .trim()
            .regex(/\.pdf$/i, 'Pick a PDF')
            .refine((path) => documents.includes(fromSettings(path)), {
              error: (issue) => `${fromSettings(String(issue.input))} doesn't exist: upload the PDF again`,
            }),
          /** The link-preview image (Open Graph). Cropped to 1200 x 630; PNG, JPG or WebP, not SVG. */
          ogImage: z.preprocess((path, ctx) => {
            if (typeof path === 'string' && /\.svg$/i.test(path)) {
              ctx.addIssue({ code: 'custom', message: 'Link previews need a PNG, JPG or WebP, not an SVG' });
            }
            return path;
          }, image()),
          /** Describes the preview image. Empty: "<name>, <role line>. <one-liner>" (the default card's text). */
          ogImageAlt: blank(z.string().trim().optional()),
          /** After "© <year> <name> · " in the footer. */
          footerText: blank(linkedLine.optional()),
          /** The footer's second, smaller line. Empty: no line. */
          footerCredits: blank(linkedLine.optional()),
        })
        .strict(),
    ),
});

export const collections = { settings, sections, techGroups, technologies, projects, experience, education };
