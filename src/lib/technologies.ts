/**
 * Technologies (src/content/technologies/, one file each), and the names behind the references in
 * projects and roles. A reference is the technology's file name ("python.yml").
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type Technology = CollectionEntry<'technologies'>;

let cached: Promise<Map<string, Technology>> | undefined;

/** Every technology, by id (its file name). */
export function getTechnologies(): Promise<Map<string, Technology>> {
  cached ??= getCollection('technologies').then((list) => new Map(list.map((tech) => [tech.id, tech])));
  return cached;
}

/**
 * The names of the referenced technologies, in order. A reference to a file that doesn't exist fails
 * the build, naming the entry that holds it.
 */
export async function techNames(refs: readonly { id: string }[], owner: string): Promise<string[]> {
  const all = await getTechnologies();
  return refs.map(({ id }) => {
    const tech = all.get(id);
    if (!tech) {
      throw new Error(
        `${owner}: technology "${id}" doesn't exist. Pick one from the list, or add src/content/technologies/${id}.`,
      );
    }
    return tech.data.name;
  });
}
