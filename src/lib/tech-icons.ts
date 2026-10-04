/**
 * Tech logos (DESIGN.md 4.5), found at build time in the installed icon sets, so a technology added in
 * the CMS gets its logo with no code change:
 * 1. Devicon (MIT, https://devicon.dev): full-color logos, the "original" SVG where there is one.
 * 2. Simple Icons (CC0, https://simpleicons.org): one-color logos in the brand's color.
 * 3. Neither: a neutral code glyph, and a build warning naming the technology.
 *
 * The name is matched in each set by its slug ("Tailwind CSS" -> tailwindcss, "C++" -> cplusplus),
 * Devicon's alternative names and Simple Icons' titles and aliases. An icon override wins: a Simple
 * Icons slug ("springboot"), or "devicon:<name>" for Devicon ("devicon:spring").
 *
 * Shared by src/lib/tech.ts (the build) and scripts/icons-check.mjs (`npm run icons:check`), so it
 * imports only packages and Node built-ins (Node runs this file directly, stripping the types).
 * Nothing here reaches the browser: the build inlines each chosen SVG.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { titleToSlug } from 'simple-icons/sdk';

const require = createRequire(import.meta.url);

interface DeviconEntry {
  name: string;
  altnames?: string[];
  versions: { svg: string[] };
}

interface SimpleIconEntry {
  title: string;
  slug: string;
  hex: string;
  aliases?: { aka?: string[] };
}

export type IconSet = 'devicon' | 'simple-icons' | 'fallback';

export interface ResolvedIcon {
  set: IconSet;
  /** The icon's id in its set ("python", "springboot"); the fallback's is "code". */
  slug: string;
  /** Devicon's file variant ("original", "plain", ...). */
  variant?: string;
  /** "devicon:python-original", "simple-icons:springboot" or "fallback". */
  label: string;
  /** A standalone SVG document. Simple Icons paths are filled with the brand color; the fallback
      draws in currentColor. */
  svg: string;
  /** How it was found: the name, an alias, or the override. */
  via: 'name' | 'override';
  /** Set when the override didn't match anything (the name was used instead). */
  overrideMissed?: string;
}

/** Devicon's files, best first: full color, then one-color, then the wordmarks. */
const DEVICON_VARIANTS = ['original', 'plain', 'original-wordmark', 'plain-wordmark', 'line', 'line-wordmark'];

/** A loose key for matching names: lowercase letters and digits, with + and # spelled out. */
const key = (value: string) =>
  value
    .toLowerCase()
    .replace(/^\./, 'dot')
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]/g, '');

/** Simple Icons' own slug rule, with "#" spelled out first (its rule drops it, so "C#" would be C). */
const simpleSlug = (value: string) => titleToSlug(value.replace(/#/g, 'sharp'));

/**
 * Near-miss spellings to try after the exact key, the way the sets name things: "Vue" is vuejs (Devicon)
 * or vuedotjs (Simple Icons), "HTML" html5, "CSS" css3, "Postgres" postgresql, "Excel" microsoftexcel.
 */
const variants = (k: string) => [
  `${k}js`,
  `${k}dotjs`,
  k.replace(/(dot)?js$/, ''),
  `${k}5`,
  `${k}3`,
  `${k}ql`,
  `microsoft${k}`,
  `google${k}`,
  `apache${k}`,
];

let indexes:
  | {
      devicon: Map<string, DeviconEntry>;
      deviconByName: Map<string, DeviconEntry>;
      simple: Map<string, SimpleIconEntry>;
      simpleBySlug: Map<string, SimpleIconEntry>;
    }
  | undefined;

/** Lookup tables, built once: by loose key (names, alternative names, titles, aliases) and by id. */
function getIndexes() {
  if (indexes) return indexes;
  const devicon = new Map<string, DeviconEntry>();
  const deviconByName = new Map<string, DeviconEntry>();
  for (const entry of require('devicon/devicon.json') as DeviconEntry[]) {
    deviconByName.set(entry.name, entry);
    for (const name of [entry.name, ...(entry.altnames ?? [])]) {
      if (!devicon.has(key(name))) devicon.set(key(name), entry);
    }
  }
  const simple = new Map<string, SimpleIconEntry>();
  const simpleBySlug = new Map<string, SimpleIconEntry>();
  const icons = require('simple-icons/icons.json') as SimpleIconEntry[];
  for (const entry of icons) simpleBySlug.set(entry.slug, entry);
  // Titles first, so an alias never takes a title's place.
  for (const entry of icons) if (!simple.has(key(entry.title))) simple.set(key(entry.title), entry);
  for (const entry of icons) {
    for (const aka of entry.aliases?.aka ?? []) if (!simple.has(key(aka))) simple.set(key(aka), entry);
  }
  indexes = { devicon, deviconByName, simple, simpleBySlug };
  return indexes;
}

function deviconIcon(entry: DeviconEntry, via: ResolvedIcon['via']): ResolvedIcon | undefined {
  const variant = DEVICON_VARIANTS.find((v) => entry.versions.svg.includes(v));
  if (!variant) return undefined;
  const file = require.resolve(`devicon/icons/${entry.name}/${entry.name}-${variant}.svg`);
  return {
    set: 'devicon',
    slug: entry.name,
    variant,
    label: `devicon:${entry.name}-${variant}`,
    svg: readFileSync(file, 'utf8'),
    via,
  };
}

function simpleIcon(entry: SimpleIconEntry, via: ResolvedIcon['via']): ResolvedIcon {
  const file = require.resolve(`simple-icons/icons/${entry.slug}.svg`);
  // One path in a 24 x 24 box; the brand color goes on a group around it.
  const svg = readFileSync(file, 'utf8')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>)/, `$1<g fill="#${entry.hex}">$2</g>$3`);
  return { set: 'simple-icons', slug: entry.slug, label: `simple-icons:${entry.slug}`, svg, via };
}

/** A neutral code glyph on the site's 24 px grid and 1.75 stroke (ui/Icon's style), in currentColor. */
export const FALLBACK: ResolvedIcon = {
  set: 'fallback',
  slug: 'code',
  label: 'fallback',
  svg:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" ' +
    'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5.5l-3 13"/></g></svg>',
  via: 'name',
};

/** The override's icon: "devicon:<name>", "simple-icons:<slug>" / "si:<slug>", or a bare Simple Icons slug. */
function byOverride(override: string): ResolvedIcon | undefined {
  const { deviconByName, devicon, simpleBySlug, simple } = getIndexes();
  const [, prefix, id] = /^(?:(devicon|simple-icons|si):)?(.+)$/i.exec(override.trim()) ?? [];
  if (!id) return undefined;
  const set = prefix?.toLowerCase();
  if (set === 'devicon') {
    const entry = deviconByName.get(id.toLowerCase()) ?? devicon.get(key(id));
    return entry && deviconIcon(entry, 'override');
  }
  const si = simpleBySlug.get(id.toLowerCase()) ?? simple.get(key(id));
  if (si) return simpleIcon(si, 'override');
  if (set) return undefined;
  // A bare name that isn't a Simple Icons slug may still be a Devicon name.
  const entry = deviconByName.get(id.toLowerCase());
  return entry && deviconIcon(entry, 'override');
}

/** The name's icon: Devicon first (the exact name, then near misses), then Simple Icons the same way. */
function byName(name: string): ResolvedIcon | undefined {
  const { devicon, simple, simpleBySlug } = getIndexes();
  const k = key(name);
  const tries = [k, ...variants(k)].filter((t, i, all) => t && all.indexOf(t) === i);
  for (const t of tries) {
    const entry = devicon.get(t);
    const found = entry && deviconIcon(entry, 'name');
    if (found) return found;
  }
  const exact = simple.get(k) ?? simpleBySlug.get(simpleSlug(name));
  if (exact) return simpleIcon(exact, 'name');
  for (const t of tries.slice(1)) {
    const entry = simple.get(t) ?? simpleBySlug.get(t);
    if (entry) return simpleIcon(entry, 'name');
  }
  return undefined;
}

/**
 * A technology's logo. `override` (the content file's `icon`) wins when it matches; otherwise the name
 * is looked up; with no match at all, the fallback glyph.
 */
export function resolveTechIcon(name: string, override?: string): ResolvedIcon {
  const wanted = override?.trim();
  if (wanted) {
    const found = byOverride(wanted);
    if (found) return found;
  }
  const found = byName(name) ?? FALLBACK;
  return wanted ? { ...found, overrideMissed: wanted } : found;
}
