/**
 * The projects on the page and the technologies that lead to them (DESIGN.md 4.4, 4.5, 8.17). Every
 * component reads projects through here, so M10a's fields (`visible`, `featured`, a renamed tech
 * list) change one place.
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

/** A technology's slug for the URL (#projects?tech=<slug>) and the build's CSS: lowercase letters, digits and dashes. */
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

/**
 * Whether a project's card is in the grid on the page. Every visible project today; 9e shows only the
 * featured ones there and the rest in an All projects overlay.
 */
export const inGrid = (_project: Project): boolean => true;

export interface TechLink {
  name: string;
  slug: string;
  /**
   * Where a tech tile or tag leads: `grid` when a card in the grid uses it (those cards move to the
   * top), `overlay` when only projects outside the grid do (9e opens the All projects overlay).
   */
  target: 'grid' | 'overlay';
}

/**
 * Every technology the visible projects use, by slug. A tech tile is a link only when it's here. The
 * build fails when two spellings share a slug ("React" and "react") or a slug is empty.
 */
export function techLinks(projects: readonly Project[]): Map<string, TechLink> {
  const bySlug = new Map<string, TechLink>();
  for (const project of projects) {
    for (const name of new Set(projectTech(project))) {
      const slug = techSlug(name);
      if (!slug) throw new Error(`Project "${project.data.title}": the tag "${name}" has no letters or digits for its URL`);
      const known = bySlug.get(slug);
      if (known && known.name !== name) {
        throw new Error(`Projects tag both "${known.name}" and "${name}" (both #projects?tech=${slug}): use one spelling`);
      }
      const target = known?.target === 'grid' || inGrid(project) ? 'grid' : 'overlay';
      bySlug.set(slug, { name, slug, target });
    }
  }
  return bySlug;
}
