/**
 * The projects on the site and the technologies that lead to them (DESIGN.md 4.4, 4.5, 8.19, 8.21).
 * Every component reads projects through here, so a field change touches one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { formatDateRange, type DateRange } from './dates';
import { getGitHubData } from './github';
import { repoFromUrl } from './github-repo';
import { getSite } from './site';
import { techNames } from './technologies';

/** A project entry, with what the card needs resolved from elsewhere. */
export type Project = CollectionEntry<'projects'> & {
  /** Its technologies' names (the tags on its card), in order. */
  tech: readonly string[];
  /** Its repo's GitHub stars, from src/data/github.json (scripts/fetch-github.mjs); undefined: none shown. */
  stars?: number;
  /** The buttons it shows: on in the content file and the URL filled. */
  links: { github?: string; demo?: string };
  /** When it was built, after the role ("Dec 2025 – Present"); undefined without a start month. */
  dates?: DateRange;
};

const warned = new Set<string>();
function warnOnce(message: string, tag = 'projects') {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[${tag}] warning: ${message}`);
}

/**
 * The longest a metric should be (DESIGN.md 4.4; Aarush's pick): about two lines in a 352 px card, where
 * `small` text (about 7 px a character) has 290 px beside the 14 px icon, so about 40 fit on one line.
 * Longer ones make the card taller than its neighbor, so the build warns (never fails). Measured:
 * qa/project-cards-v2/metric-width.mjs.
 */
export const METRIC_MAX = 60;

function checkMetrics(entry: CollectionEntry<'projects'>) {
  entry.data.metrics.forEach(({ text }, i) => {
    if (text.length <= METRIC_MAX) return;
    warnOnce(
      `"${entry.data.title}" (src/content/projects/${entry.id}.yml) Metric ${i + 1}: "${text}" is ${text.length} ` +
        `characters; keep metrics to ${METRIC_MAX} (about two lines in a card). Shorten it in Pages CMS (Projects, Metrics).`,
      'metrics',
    );
  });
}

/** "Dec 2025 – Present", "Jun – Aug 2026", "Dec 2025" (a start month alone); none without a start month. */
function datesOf({ start, end, current }: CollectionEntry<'projects'>['data']): DateRange | undefined {
  if (!start) return undefined;
  return formatDateRange(start, current ? 'present' : (end ?? start));
}

/**
 * The repo's star count, when "Show GitHub stars" is on and the GitHub URL is a repo. Stars don't
 * depend on the GitHub button: hiding the button keeps them.
 */
function starsFor(entry: CollectionEntry<'projects'>, cached: Record<string, number>): number | undefined {
  const { github, showStars, title } = entry.data;
  if (!showStars) return undefined;
  const repo = repoFromUrl(github);
  if (!repo) {
    warnOnce(
      `"${title}" (src/content/projects/${entry.id}.yml): "Show GitHub stars" is on, but ${
        github ? `${github} isn't a repo URL (https://github.com/<owner>/<repo>)` : 'there is no GitHub URL'
      }, so no stars show. Add the repo URL or turn the toggle off.`,
    );
    return undefined;
  }
  return cached[repo.key] || undefined;
}

/** Numbers first, smallest first; a missing number after every set one. */
const byNumber = (a: number | undefined, b: number | undefined) =>
  a === b ? 0 : a === undefined ? 1 : b === undefined ? -1 : a - b;

/** Every visible project, in All projects order: by `allOrder` (missing ones last), then by title. */
export async function getProjects(): Promise<Project[]> {
  const entries = (await getCollection('projects')).filter((project) => project.data.visible);
  const cached = getGitHubData((await getSite()).github.username)?.stars ?? {};
  const projects = await Promise.all(
    entries.map(async (entry): Promise<Project> => {
      const { github, showGithub, demo, showDemo } = entry.data;
      checkMetrics(entry);
      return {
        ...entry,
        tech: await techNames(entry.data.technologies, `Project "${entry.data.title}" (src/content/projects/${entry.id}.yml)`),
        stars: starsFor(entry, cached),
        links: { github: showGithub ? github : undefined, demo: showDemo ? demo : undefined },
        dates: datesOf(entry.data),
      };
    }),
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

/** How many cards the Projects section shows (DESIGN.md 8.33): fewer only when fewer projects are visible. */
export const GRID_SIZE = 4;

/**
 * The Projects section's cards with no technology chosen: the featured ones by `featuredOrder`, filled up
 * from the rest in All projects order when fewer than four are featured, cut to four.
 */
export function gridDefault(projects: readonly Project[]): Project[] {
  const featured = featuredProjects(projects);
  return [...featured, ...projects.filter((project) => !featured.includes(project))].slice(0, GRID_SIZE);
}

/**
 * The Projects section's cards with a technology chosen: every visible project in All projects order
 * (`projects` comes sorted from getProjects), the ones using it first, each group keeping that order,
 * cut to four.
 */
export function gridFor(projects: readonly Project[], slug: string): Project[] {
  const uses = (project: Project) => projectTech(project).some((name) => techSlug(name) === slug);
  return [...projects.filter(uses), ...projects.filter((project) => !uses(project))].slice(0, GRID_SIZE);
}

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
   * A project the Projects section shows with no technology chosen (gridDefault: the featured ones) uses
   * it, so without JS the tile links to #projects. Otherwise it links to /projects, which lists them all.
   * With JS every tile puts its projects first in the section (DESIGN.md 8.33).
   */
  featured: boolean;
  /** How many visible projects use it: the count on its tech chip ("React · 2"). */
  count: number;
}

/**
 * Every technology the visible projects use, by slug. A tech tile is a link only when it's here. The
 * build fails when two spellings share a slug ("React" and "react") or a slug is empty.
 */
export function techLinks(projects: readonly Project[]): Map<string, TechLink> {
  const bySlug = new Map<string, TechLink>();
  const shown = new Set(gridDefault(projects));
  for (const project of projects) {
    for (const name of new Set(projectTech(project))) {
      const slug = techSlug(name);
      if (!slug) throw new Error(`Project "${project.data.title}": the tag "${name}" has no letters or digits for its URL`);
      const known = bySlug.get(slug);
      if (known && known.name !== name) {
        throw new Error(`Projects tag both "${known.name}" and "${name}" (both #projects?tech=${slug}): use one spelling`);
      }
      bySlug.set(slug, { name, slug, featured: Boolean(known?.featured) || shown.has(project), count: (known?.count ?? 0) + 1 });
    }
  }
  return bySlug;
}
