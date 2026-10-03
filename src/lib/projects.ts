/**
 * The projects on the page and the technologies they're filtered by (DESIGN.md 4.4, 8.17). Every
 * component reads projects through here, so M10a's fields (`visible`, a renamed tech list) change one
 * place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** The projects in page order: by `order`, then by title. */
export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

/** A project's technologies: the tags on its card. */
export const projectTech = (project: Project): readonly string[] => project.data.tags;

/** A technology's slug for the URL (#filter-<slug>) and the filter's CSS: lowercase letters, digits and dashes. */
export function techSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/c\+\+/g, 'cpp')
    .replace(/c#/g, 'csharp')
    .replace(/\.net\b/g, 'dotnet')
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface TechFilter {
  name: string;
  slug: string;
  /** How many projects use it. */
  count: number;
}

/**
 * Every technology across the projects, the most used first, then A-Z. The build fails when two
 * spellings share a slug ("React" and "react"), or a technology's slug is empty or "all" (the All chip).
 */
export function techFilters(projects: readonly Project[]): TechFilter[] {
  const bySlug = new Map<string, TechFilter>();
  for (const project of projects) {
    for (const name of new Set(projectTech(project))) {
      const slug = techSlug(name);
      if (!slug || slug === 'all') {
        throw new Error(`Project "${project.data.title}": the tag "${name}" can't be a filter (its slug is "${slug}")`);
      }
      const known = bySlug.get(slug);
      if (known && known.name !== name) {
        throw new Error(`Projects tag both "${known.name}" and "${name}" (both #filter-${slug}): use one spelling`);
      }
      bySlug.set(slug, { name, slug, count: (known?.count ?? 0) + 1 });
    }
  }
  return [...bySlug.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
