/**
 * The tech stack in page order (DESIGN.md 4.5), with each logo resolved at build time: the SVG path
 * is inlined and nothing ships to the browser.
 *
 * Logo sources:
 * - Simple Icons (CC0 1.0), https://simpleicons.org, from the simple-icons package.
 * - Devicon 2.17.0 (MIT), https://devicon.dev, vendored below for logos Simple Icons doesn't ship.
 */
import * as simpleIcons from 'simple-icons';
import { tech, techCategories, type Tech, type TechCategory } from '../data/tech';
import { color, contrast } from './tokens';

interface IconSource {
  viewBox: string;
  path: string;
  /** Brand color, #rrggbb. */
  hex: string;
}

/** "devicon:<name>" logos. Java's left Simple Icons at Oracle's request. */
const devicon: Record<string, IconSource> = {
  java: {
    viewBox: '0 0 128 128',
    hex: '#ea2d2e',
    path: 'M47.617 98.12c-19.192 5.362 11.677 16.439 36.115 5.969-4.003-1.556-6.874-3.351-6.874-3.351-10.897 2.06-15.952 2.222-25.844 1.092-8.164-.935-3.397-3.71-3.397-3.71zm33.189-10.46c-14.444 2.779-22.787 2.69-33.354 1.6-8.171-.845-2.822-4.805-2.822-4.805-21.137 7.016 11.767 14.977 41.309 6.336-3.14-1.106-5.133-3.131-5.133-3.131zm11.319-60.575c.001 0-42.731 10.669-22.323 34.187 6.024 6.935-1.58 13.17-1.58 13.17s15.289-7.891 8.269-17.777c-6.559-9.215-11.587-13.793 15.634-29.58zm9.998 81.144s3.529 2.91-3.888 5.159c-14.102 4.272-58.706 5.56-71.095.171-4.45-1.938 3.899-4.625 6.526-5.192 2.739-.593 4.303-.485 4.303-.485-4.952-3.487-32.013 6.85-13.742 9.815 49.821 8.076 90.817-3.637 77.896-9.468zM85 77.896c2.395-1.634 5.703-3.053 5.703-3.053s-9.424 1.685-18.813 2.474c-11.494.964-23.823 1.154-30.012.326-14.652-1.959 8.033-7.348 8.033-7.348s-8.812-.596-19.644 4.644C17.455 81.134 61.958 83.958 85 77.896zm5.609 15.145c-.108.29-.468.616-.468.616 31.273-8.221 19.775-28.979 4.822-23.725-1.312.464-2 1.543-2 1.543s.829-.334 2.678-.72c7.559-1.575 18.389 10.119-5.032 22.286zM64.181 70.069c-4.614-10.429-20.26-19.553.007-35.559C89.459 14.563 76.492 1.587 76.492 1.587c5.23 20.608-18.451 26.833-26.999 39.667-5.821 8.745 2.857 18.142 14.688 28.815zm27.274 51.748c-19.187 3.612-42.854 3.191-56.887.874 0 0 2.874 2.38 17.646 3.331 22.476 1.437 57-.8 57.816-11.436.001 0-1.57 4.032-18.575 7.231z',
  },
};

const simpleIconsBySlug = new Map(Object.values(simpleIcons).map((icon) => [icon.slug, icon]));

function iconSource(slug: string, name: string): IconSource {
  if (slug.startsWith('devicon:')) {
    const icon = devicon[slug.slice('devicon:'.length)];
    if (!icon) throw new Error(`Tech stack: "${name}" uses ${slug}, which isn't in src/lib/tech.ts`);
    return icon;
  }
  const icon = simpleIconsBySlug.get(slug);
  if (!icon) {
    throw new Error(
      `Tech stack: "${name}" uses icon "${slug}", which isn't a Simple Icons slug (search simpleicons.org; the slug is the last part of the icon's URL)`,
    );
  }
  return { viewBox: '0 0 24 24', path: icon.path, hex: `#${icon.hex.toLowerCase()}` };
}

/*
 * Contrast. The tile behind a logo is the logo's color at 20% over the card (site 2 measured). The
 * logos are decorative, so WCAG doesn't require a ratio, but each one should still read: a logo whose
 * brand color is under 3:1 (the non-text minimum) on its own tile is mixed toward the text color
 * until it gets there. Dark brands come out light grey; most keep their color as is.
 */
const TILE_ALPHA = 0.2;
const MIN_RATIO = 3;

/** Mixes two #rrggbb colors channel by channel in sRGB, as the browser composites: t = share of b. */
function mix(a: string, b: string, t: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;
}

function readableColor(brand: string) {
  const card = color('surface');
  const text = color('text');
  const steps = 20;
  for (let step = 0; step <= steps; step++) {
    const fill = mix(brand, text, step / steps);
    const ratio = contrast(fill, mix(card, fill, TILE_ALPHA));
    if (ratio >= MIN_RATIO) return { color: fill, ratio, adjusted: step > 0 };
  }
  throw new Error(`Tech stack: no readable logo color for ${brand}`);
}

export interface TechEntry extends Tech {
  logo: {
    viewBox: string;
    path: string;
    /** #rrggbb: the brand color, or a lighter mix of it when the brand color is under 3:1. */
    color: string;
    /** `color` against its tile. */
    ratio: number;
    /** The brand color was lightened to reach 3:1. */
    adjusted: boolean;
  };
}

function resolve(entry: Tech): TechEntry {
  const words = entry.descriptor.trim().split(/\s+/).length;
  if (words < 2 || words > 4) {
    throw new Error(`Tech stack: "${entry.name}" descriptor has ${words} words; use 2-4`);
  }
  const { viewBox, path, hex } = iconSource(entry.icon, entry.name);
  return { ...entry, logo: { viewBox, path, ...readableColor(hex) } };
}

export interface TechGroup {
  category: TechCategory;
  items: TechEntry[];
}

/** Groups in category order, cards in file order. Empty groups are left out. */
export function getTechGroups(): TechGroup[] {
  const entries = tech.map(resolve);
  return techCategories
    .map((category) => ({ category, items: entries.filter((e) => e.category === category) }))
    .filter((group) => group.items.length > 0);
}
