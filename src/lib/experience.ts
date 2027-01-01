/**
 * Experience entries in page order (DESIGN.md 4.3), shared by the section and /preview/logos: roles
 * (src/content/experience/) on the timeline, then degrees (src/content/education/) in tiles.
 */
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_BACKDROP, type Backdrop } from './backdrop';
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
  /** Education only: "4.0/4.0" (GPA/scale), shown after the date. */
  gpa?: string;
  /** Education only: short honors after the GPA. */
  honors: readonly string[];
  education: boolean;
  /** Education only: the photo behind the tile. */
  photo?: { src: ImageMetadata; crop: Backdrop };
  /** The logo fields, for src/lib/logo.ts. */
  data: Role['data'] | Degree['data'];
}

// Ongoing first, then latest end, then latest start. "YYYY-MM" strings sort correctly as text.
const endKey = (e: EntryView) => (e.end === 'present' ? '9999-12' : e.end);
const newestFirst = (a: EntryView, b: EntryView) => endKey(b).localeCompare(endKey(a)) || b.start.localeCompare(a.start);

/** This month at build time, "YYYY-MM" (UTC). A graduation in it or later is "Expected". */
const thisMonth = () => new Date().toISOString().slice(0, 7);

/** Visible roles, then visible degrees, each by `order` (lower first), equal orders newest first. */
export async function getExperience(): Promise<{ roles: EntryView[]; education: EntryView[] }> {
  const roleEntries = (await getCollection('experience')).filter((entry) => entry.data.visible);
  const roles = await Promise.all(
    roleEntries.map(
      async (entry): Promise<EntryView & { order: number }> => ({
        id: `experience/${entry.id}`,
        file: `src/content/experience/${entry.id}.yml`,
        title: entry.data.role,
        org: entry.data.organization,
        location: entry.data.location,
        start: entry.data.start,
        end: entry.data.current ? 'present' : entry.data.end!,
        expected: false,
        bullets: entry.data.bullets,
        tech: await techNames(entry.data.technologies, `Role "${entry.data.role}" (src/content/experience/${entry.id}.yml)`),
        coursework: [],
        honors: [],
        education: false,
        data: entry.data,
        order: entry.data.order,
      }),
    ),
  );
  const now = thisMonth();
  const education = (await getCollection('education'))
    .filter((entry) => entry.data.visible)
    .map(
      (entry): EntryView & { order: number } => ({
        id: `education/${entry.id}`,
        file: `src/content/education/${entry.id}.yml`,
        title: entry.data.degree,
        org: entry.data.school,
        location: entry.data.location,
        start: entry.data.graduation,
        end: entry.data.graduation,
        expected: entry.data.graduation >= now,
        bullets: [],
        tech: [],
        coursework: entry.data.coursework,
        gpa: entry.data.gpa,
        honors: entry.data.honors,
        education: true,
        photo: entry.data.background && { src: entry.data.background, crop: entry.data.backgroundCrop ?? DEFAULT_BACKDROP },
        data: entry.data,
        order: entry.data.order,
      }),
    );
  return {
    roles: roles.sort((a, b) => a.order - b.order || newestFirst(a, b)),
    education: education.sort((a, b) => a.order - b.order || newestFirst(a, b)),
  };
}
