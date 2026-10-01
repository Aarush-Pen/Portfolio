import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Year and month, e.g. "2026-05". Kept as a string so dates never shift with the time zone. */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One line: what it is and why it exists. */
        summary: z.string(),
        /** My part in it, e.g. "Solo" or "Backend lead, team of 3". */
        role: z.string().optional(),
        /** Outcome line. `metric` is the number shown in the highlight color. */
        impact: z.object({ metric: z.coerce.string().optional(), text: z.string() }).optional(),
        tags: z.array(z.string()).min(1),
        github: z.url().optional(),
        demo: z.url().optional(),
        /** Required when GitHub or the demo is missing: one line saying why. */
        linkNote: z.string().optional(),
        /**
         * 16:10 image in src/assets/projects/, as a path from the entry: ../../assets/projects/x.png.
         * Astro resizes it and serves webp. Other ratios are shown cropped to 16:10.
         */
        image: z.object({ src: image(), alt: z.string() }),
        /** Position on the page, 1 first. */
        order: z.number().int().positive(),
      })
      .refine((p) => (p.github && p.demo) || p.linkNote, {
        message: 'Add linkNote when the GitHub or demo link is missing',
        path: ['linkNote'],
      }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    kind: z.enum(['work', 'education']),
    /** Role, or degree for education. */
    title: z.string(),
    org: z.string(),
    location: z.string().optional(),
    start: yearMonth,
    /** Omit while the role is ongoing. */
    end: yearMonth.optional(),
    /** The end date is a future, expected date (graduation). */
    expected: z.boolean().default(false),
    /** One or two impact bullets, with a number where possible. */
    bullets: z.array(z.string()).max(2).default([]),
  }),
});

export const collections = { projects, experience };
