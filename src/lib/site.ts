/**
 * Site-wide content from src/content/settings/ (Pages CMS: Settings and Sections), plus the values
 * derived from it. Every name, link and contact detail on the site comes through here.
 */
import { getEntry } from 'astro:content';

/** The stable resume URL, whatever the uploaded file is called (src/pages/resume.pdf.ts). */
export const RESUME_URL = '/resume.pdf';

async function loadSections() {
  const entry = await getEntry('sections', 'sections');
  if (!entry) throw new Error('Sections: src/content/settings/sections.yml is missing');
  return entry.data;
}

export type Sections = Awaited<ReturnType<typeof loadSections>>;

async function load() {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('Settings: src/content/settings/site.yml is missing');
  const { resume, ...data } = entry.data;
  const sections = await getSections();
  const githubUrl = `https://github.com/${data.githubUsername}`;
  const roleLine = data.affiliation ? `${data.title} · ${data.affiliation}` : data.title;
  return {
    ...data,
    /** "Software Engineer · UVA '28" (the hero's role line). */
    roleLine,
    /** The link preview image's alt text: Settings' own, or the default card's text. */
    ogAlt: data.ogImageAlt ?? `${data.name}, ${roleLine}. ${data.oneLiner}`,
    github: {
      username: data.githubUsername,
      url: githubUrl,
      /** "View all repos" at the end of the projects section. */
      repos: `${githubUrl}?tab=repositories`,
    },
    /** The resume's URL; `resumeFile` is the PDF chosen in Settings, served there. */
    resume: RESUME_URL,
    resumeFile: resume,
    /**
     * Header and menu links, in page order: the linked sections that are shown. Each id is a section
     * id in src/pages/index.astro. Activity and Contact have no link.
     */
    nav: (['experience', 'projects', 'stack'] as const)
      .filter((id) => sections[id].visible)
      .map((id) => ({ id, label: sections[id].navLabel })),
  };
}

export type Site = Awaited<ReturnType<typeof load>>;

let site: Promise<Site> | undefined;
let sections: Promise<Sections> | undefined;

/** The settings, loaded once per build. */
export function getSite(): Promise<Site> {
  site ??= load();
  return site;
}

/** Each section's toggle and headings (the hero always shows), loaded once per build. */
export function getSections(): Promise<Sections> {
  sections ??= loadSections();
  return sections;
}
