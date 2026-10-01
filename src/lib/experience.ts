/**
 * Experience entries in page order (DESIGN.md 4.3), shared by the section and /preview/logos.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'experience'>;

// Ongoing first, then latest end, then latest start. "YYYY-MM" strings sort correctly as text.
const endKey = (e: Entry) => (e.data.end === 'present' ? '9999-12' : e.data.end);
const newestFirst = (a: Entry, b: Entry) =>
  endKey(b).localeCompare(endKey(a)) || b.data.start.localeCompare(a.data.start);

/** Roles newest first, then education entries in the same order. */
export async function getExperience() {
  const entries = await getCollection('experience');
  return {
    roles: entries.filter((e) => e.data.kind === 'work').sort(newestFirst),
    education: entries.filter((e) => e.data.kind === 'education').sort(newestFirst),
  };
}
