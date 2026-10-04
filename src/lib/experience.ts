/**
 * Experience entries in page order (DESIGN.md 4.3), shared by the section and /preview/logos: roles
 * (src/content/experience/) on the timeline, then degrees (src/content/education/) in tiles.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { techNames } from './technologies';

type Role = CollectionEntry<'experience'>;
type Degree = CollectionEntry<'education'>;

/** What ExperienceEntry renders, for a role or a degree. */
export interface EntryView {
  /** Unique across both collections: "experience/<file>" or "education/<file>". */
  id: string;
  /** The content file, for messages and /preview/logos. */
  file: string;
  /** The role, or the degree. */
  title: string;
  /** The organization, or the school (bold in the education tile). */
  org: string;
  location?: string;
  start: string;
  /** "YYYY-MM" or "present". */
  end: string;
  expected: boolean;
  bullets: readonly string[];
  /** Technology names, shown as chips. */
  tech: readonly string[];
  coursework: readonly string[];
  education: boolean;
  /** The logo fields, for src/lib/logo.ts. */
  data: Role['data'] | Degree['data'];
}

// Ongoing first, then latest end, then latest start. "YYYY-MM" strings sort correctly as text.
const endKey = (e: EntryView) => (e.end === 'present' ? '9999-12' : e.end);
const newestFirst = (a: EntryView, b: EntryView) => endKey(b).localeCompare(endKey(a)) || b.start.localeCompare(a.start);

/** Roles newest first, then education entries in the same order. */
export async function getExperience(): Promise<{ roles: EntryView[]; education: EntryView[] }> {
  const roles = await Promise.all(
    (await getCollection('experience')).map(
      async (entry): Promise<EntryView> => ({
        id: `experience/${entry.id}`,
        file: `src/content/experience/${entry.id}.yml`,
        title: entry.data.title,
        org: entry.data.org,
        location: entry.data.location,
        start: entry.data.start,
        end: entry.data.end,
        expected: false,
        bullets: entry.data.bullets,
        tech: await techNames(entry.data.technologies, `Role "${entry.data.title}" (src/content/experience/${entry.id}.yml)`),
        coursework: [],
        education: false,
        data: entry.data,
      }),
    ),
  );
  const education = (await getCollection('education')).map(
    (entry): EntryView => ({
      id: `education/${entry.id}`,
      file: `src/content/education/${entry.id}.yml`,
      title: entry.data.title,
      org: entry.data.org,
      location: entry.data.location,
      start: entry.data.start,
      end: entry.data.end,
      expected: entry.data.expected,
      bullets: [],
      tech: [],
      coursework: entry.data.coursework,
      education: true,
      data: entry.data,
    }),
  );
  return { roles: roles.sort(newestFirst), education: education.sort(newestFirst) };
}
