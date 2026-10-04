/**
 * Site-wide content from src/content/settings/site.yml (Pages CMS: Settings), plus the values derived
 * from it. Every name, link and contact detail on the site comes through here.
 */
import { getEntry } from 'astro:content';

/** The stable resume URL, whatever the uploaded file is called. */
export const RESUME_URL = '/resume.pdf';

/** Header and menu links, in page order. Each id is a section id in src/pages/index.astro. The
    GitHub activity section (#activity, M9) and Contact (#contact, polish 1) have no link. */
const nav = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
] as const;

async function load() {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('Settings: src/content/settings/site.yml is missing');
  const data = entry.data;
  const githubUrl = `https://github.com/${data.githubUsername}`;
  return {
    ...data,
    /** "Software Engineer · UVA '28" (the hero's role line). */
    roleLine: data.affiliation ? `${data.title} · ${data.affiliation}` : data.title,
    github: {
      username: data.githubUsername,
      url: githubUrl,
      /** "View all repos" at the end of the projects section. */
      repos: `${githubUrl}?tab=repositories`,
    },
    resume: RESUME_URL,
    nav,
  };
}

export type Site = Awaited<ReturnType<typeof load>>;

let cached: Promise<Site> | undefined;

/** The settings, loaded once per build. */
export function getSite(): Promise<Site> {
  cached ??= load();
  return cached;
}
