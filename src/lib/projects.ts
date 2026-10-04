/**
 * The projects on the site and the technologies that lead to them (DESIGN.md 4.4, 4.5, 8.19, 8.21).
 * Every component reads projects through here, so a field change touches one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { techNames } from './technologies';

/** A project entry, with its technologies' names (the tags on its card) resolved, in order. */
export type Project = CollectionEntry<'projects'> & { tech: readonly string[] };

/** Numbers first, smallest first; a missing number after every set one. */
const byNumber = (a: number | undefined, b: number | undefined) =>
  a === b ? 0 : a === undefined ? 1 : b === undefined ? -1 : a - b;

/** Every visible project, in All projects order: by `allOrder` (missing ones last), then by title. */
export async function getProjects(): Promise<Project[]> {
  const entries = (await getCollection('projects')).filter((project) => project.data.visible);
  const projects = await Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      tech: await techNames(entry.data.technologies, `Project "${entry.data.title}" (src/content/projects/${entry.id}.yml)`),
    })),
  );
  return projects.sort(
    (a, b) => byNumber(a.data.allOrder, b.data.allOrder) || a.data.title.localeCompare(b.data.title),
  );
}

/**
 * The grid's projects, in grid order: the featured ones by `featuredOrder` (a missing one takes its
 * `allOrder`), then by title.
 */
export function featuredProjects(projects: readonly Project[]): Project[] {
  const place = (project: Project) => project.data.featuredOrder ?? project.data.allOrder;
  return projects
    .filter((project) => project.data.featured)
    .sort((a, b) => byNumber(place(a), place(b)) || a.data.title.localeCompare(b.data.title));
}

/** A project's technologies' names: the tags on its card. */
export const projectTech = (project: Project): readonly string[] => project.tech;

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

export interface TechLink {
  name: string;
  slug: string;
  /**
   * A featured project uses it, so the grid shows it without JS too: the tile links to #projects.
   * Otherwise only All projects shows it, and without JS the tile links to /projects.
   */
  featured: boolean;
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
      bySlug.set(slug, { name, slug, featured: Boolean(known?.featured) || project.data.featured });
    }
  }
  return bySlug;
}
