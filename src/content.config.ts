import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { metricTypeOptions } from './data/metric-types';
import { techCategories } from './data/tech-categories';
import { unsafeLinks } from './lib/inline-links';
import { projectAccents, shimmerNames } from './lib/project-colors';

/*
 * Every piece of content on the site lives in src/content/ as YAML, one file per entry (Pages CMS
 * edits these files; .pages.yml describes the forms). Images are in src/assets/media/, written as a
 * path from the entry (../../assets/media/...), so astro:assets resizes them. Objects are strict: a
 * misspelled or unknown field fails the build, naming the file and the field.
 */

/**
 * ISO 8601 year and month, e.g. "2026-05". Kept as a string so dates never shift with the time
 * zone; src/lib/dates.ts formats them at build time.
 */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

/** An end date: YYYY-MM, or "present" (any case) while the role is ongoing, shown as "Present". */
const endDate = z
  .string()
  .regex(/^(\d{4}-(0[1-9]|1[0-2])|present)$/i, 'Use YYYY-MM or "present"')
  .transform((value) => value.toLowerCase());

/**
 * A form field left empty (Pages CMS may write '' or null) counts as not set, so the default
 * applies instead of failing the build.
 */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema);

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

const projects = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One line: what it is and why it exists. */
        summary: z.string(),
        /** My part in it, e.g. "Solo" or "Backend lead, team of 3". */
        role: z.string().optional(),
        /** Results, in a row under the summary: `text` and an optional `type` each (above). */
        metrics,
        /** The technologies on its card, in order: entries of the technologies collection, by file name. */
        technologies: z.array(reference('technologies')).min(1),
        github: z.url().optional(),
        /**
         * The repo's GitHub stars, shown small and grey beside the title ("1.2k" and a star). Empty,
         * missing or 0: not shown.
         */
        stars: blank(z.number().int().nonnegative().optional()),
        demo: z.url().optional(),
        /** Required when GitHub or the demo is missing: one line saying why. */
        linkNote: z.string().optional(),
        /**
         * 16:10 image in src/assets/media/, as a path from the entry: ../../assets/media/x.png.
         * Astro resizes it and serves webp. Other ratios are shown cropped to 16:10.
         */
        image: z.object({ src: image(), alt: z.string() }),
        /** Shown on the site at all (the grid, All projects, /projects). Empty or missing: shown. */
        visible: blank(z.boolean().default(true)),
        /**
         * In the Projects section's grid. Every visible project is in All projects; a technology also
         * pulls the others built with it into the grid (DESIGN.md 8.21). Empty or missing: not featured.
         */
        featured: blank(z.boolean().default(false)),
        /** Position in the grid, 1 first. Empty or missing: allOrder's place. */
        featuredOrder: blank(z.number().int().positive().optional()),
        /** Position in All projects, 1 first. Empty or missing: after the numbered ones, by title. */
        allOrder: blank(z.number().int().positive().optional()),
        /** Card accent: tints its glare, ring and tags (DESIGN.md 8.15). Empty or missing: violet. */
        accent: blank(z.enum(projectAccents).default('violet')),
        /**
         * The title shimmer's band, from one palette color to another (DESIGN.md 8.15). Empty or
         * missing: violet -> pink. The build warns if a pair drops under 4.5:1 on the card.
         */
        shimmerFrom: blank(z.enum(shimmerNames).default('violet')),
        shimmerTo: blank(z.enum(shimmerNames).default('pink')),
      })
      .strict()
      .refine((p) => (p.github && p.demo) || p.linkNote, {
        message: 'Add linkNote when the GitHub or demo link is missing',
        path: ['linkNote'],
      }),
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
  logoFit: blank(z.enum(['auto', 'manual']).default('auto')),
  /** Manual only. Percent; 100 = the image's longer side matches the circle's width. */
  logoZoom: blank(z.number().min(50).max(300).default(100)),
  /** Manual only. Moves the image by a percent of the circle's width; + is right / down. */
  logoOffsetX: blank(z.number().min(-50).max(50).default(0)),
  logoOffsetY: blank(z.number().min(-50).max(50).default(0)),
  /** Plate behind the logo. auto: white if the image has transparency, none otherwise. */
  logoBackground: blank(z.enum(['auto', 'white', 'dark', 'none']).default('auto')),
});

/** A role on the Experience timeline. */
const experience = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/experience' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        org: z.string(),
        location: z.string().optional(),
        start: yearMonth,
        /** "present" while the role is ongoing. */
        end: endDate,
        /** One or two impact bullets, with a number where possible. */
        bullets: z.array(z.string()).max(2).default([]),
        /** Tech used in the role, shown as chips (hireability item 6: skills backed by evidence). */
        technologies: z.array(reference('technologies')).default([]),
        ...logoFields(image),
      })
      .strict()
      .refine((e) => e.end === 'present' || e.end >= e.start, {
        message: 'end is before start',
        path: ['end'],
      }),
});

/** A degree, in its own tile after the roles. */
const education = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/education' }),
  schema: ({ image }) =>
    z
      .object({
        /** The degree. */
        title: z.string(),
        /** The school. */
        org: z.string(),
        location: z.string().optional(),
        start: yearMonth,
        end: yearMonth,
        /** The end date is a future, expected date (graduation): shown as "Expected May 2028". */
        expected: z.boolean().default(false),
        /** Course names for the optional "Relevant coursework" line. */
        coursework: z.array(z.string()).default([]),
        ...logoFields(image),
      })
      .strict()
      .refine((e) => e.end >= e.start, { message: 'end is before start', path: ['end'] }),
});

/** "Lower numbers show first": a position in a list. New entries default to the end (999). */
const order = blank(z.number().default(999));

/**
 * A technology (DESIGN.md 4.5): a chip in the Tech stack, and what projects and roles reference. The
 * entry's id is its file name ("python.yml"), which is what a Pages CMS reference field stores.
 */
const technologies = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/technologies', generateId: ({ entry }) => entry }),
  schema: z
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
      category: z.enum(techCategories),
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
});

/** Per-section content: src/content/settings/sections.yml, the one entry ("sections"). */
const sections = defineCollection({
  loader: glob({ pattern: 'sections.yml', base: './src/content/settings' }),
  schema: z
    .object({
      stack: z
        .object({
          /** The Tech stack's groups, in display order: each category exactly once. */
          categoryOrder: z
            .array(z.enum(techCategories))
            .refine(
              (list) => list.length === techCategories.length && new Set(list).size === list.length,
              `List each category once: ${techCategories.join(', ')}`,
            ),
        })
        .strict(),
    })
    .strict(),
});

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
        seoDescription: z.string().trim().min(1),
        /** The hero photo, 128 px. */
        photo: image(),
        /** Empty is fine: the name sits right next to the photo. */
        photoAlt: blank(z.string().trim().default('')),
        email: z.email(),
        /** GitHub login: profile links and the Activity calendar (scripts/fetch-github.mjs). */
        githubUsername: z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/, 'Use a GitHub username, e.g. Aarush-Pen'),
        linkedin: z.url(),
        /** The line under Contact's heading. */
        contactLine: z.string().trim().min(1),
        /** After "© <year> <name> · " in the footer. */
        footerText: blank(linkedLine.optional()),
        /** The footer's second, smaller line. Empty: no line. */
        footerCredits: blank(linkedLine.optional()),
      })
      .strict(),
});

export const collections = { settings, sections, technologies, projects, experience, education };
