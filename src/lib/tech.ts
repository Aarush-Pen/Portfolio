/**
 * The tech stack in page order (DESIGN.md 4.5), from src/content/technologies/. Each logo is a full-color SVG in src/assets/tech/,
 * inlined at build time in its own colors; nothing ships to the browser.
 *
 * Logos: Devicon 2.17.0 "original" SVGs (MIT, src/assets/tech/LICENSE-devicon.txt),
 * https://devicon.dev. The marks themselves belong to their owners.
 */
import sharp from 'sharp';
import { techCategories, type TechCategory } from '../data/tech-categories';
import { getTechnologies } from './technologies';
import { color, contrast } from './tokens';

/** One technology's fields (src/content/technologies/<file>.yml). */
interface Tech {
  name: string;
  category: TechCategory;
  icon: string;
  order: number;
}

const files = import.meta.glob<string>('../assets/tech/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/**
 * The SVG's viewBox and inner markup, ready to inline. Gradient ids get a per-logo prefix: inlined
 * logos share one document, and Python's and Astro's both use id="a".
 */
function parse(svg: string, icon: string) {
  const root = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(
    svg.replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->/g, '').trim(),
  );
  const viewBox = root && /\bviewBox="([^"]+)"/.exec(root[1])?.[1];
  if (!root || !viewBox) throw new Error(`Tech stack: src/assets/tech/${icon}.svg needs an <svg> with a viewBox`);
  if (/<(script|style|foreignObject)\b/i.test(root[2])) {
    throw new Error(`Tech stack: src/assets/tech/${icon}.svg has <script>, <style> or <foreignObject>; use Devicon's file`);
  }
  const prefix = `tech-${icon}-`;
  const body = root[2]
    .replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}$1"`);
  return { viewBox, body };
}

/*
 * Logos keep their own colors, so a dark one (Astro's black "A", Next.js, Prisma) would vanish on the
 * dark chip. The build renders each logo and counts the pixels under 1.5:1 against the chip; when
 * that's more than half the logo, it sits on a small white plate (--color-logo-light), like the
 * experience logos. Measured on Devicon: visible logos have at most 11% of such pixels, dark ones 83%
 * and up.
 */
const FAINT_RATIO = 1.5;
const PLATE_SHARE = 0.5;

/** Share of the logo's painted pixels under FAINT_RATIO against the chip (0 to 1). */
async function faintShare(svg: string): Promise<number> {
  const chip = color('surface');
  const bg = [1, 3, 5].map((i) => parseInt(chip.slice(i, i + 2), 16));
  const { data } = await sharp(new TextEncoder().encode(svg), { density: 300 })
    .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let painted = 0;
  let faint = 0;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;
    if (alpha < 0.5) continue;
    painted++;
    const hex = `#${bg
      .map((c, k) => Math.round(data[i + k] * alpha + c * (1 - alpha)))
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')}`;
    if (contrast(hex, chip) < FAINT_RATIO) faint++;
  }
  return painted ? faint / painted : 1;
}

export interface TechEntry extends Tech {
  logo: {
    viewBox: string;
    /** Inner SVG markup, ids prefixed. */
    body: string;
    /** Too dark for the chip: show it on a white plate. */
    plate: boolean;
    /** Share of the logo under 1.5:1 against the chip. */
    faint: number;
  };
}

async function resolve(entry: Tech): Promise<TechEntry> {
  const svg = files[`../assets/tech/${entry.icon}.svg`];
  if (svg === undefined) {
    throw new Error(
      `Tech stack: "${entry.name}" needs src/assets/tech/${entry.icon}.svg (Devicon's original SVG: https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${entry.icon}/${entry.icon}-original.svg)`,
    );
  }
  const faint = await faintShare(svg);
  return { ...entry, logo: { ...parse(svg, entry.icon), plate: faint > PLATE_SHARE, faint } };
}

export interface TechGroup {
  category: TechCategory;
  items: TechEntry[];
}

/** Chips in a group: by `order`, then by name. */
const byOrder = (a: Tech, b: Tech) => a.order - b.order || a.name.localeCompare(b.name, 'en');

/** Groups in category order, chips by `order`. Empty groups are left out. */
export async function getTechGroups(): Promise<TechGroup[]> {
  const all = [...(await getTechnologies()).values()].map((entry) => entry.data);
  const entries = await Promise.all(all.sort(byOrder).map(resolve));
  return techCategories
    .map((category) => ({ category, items: entries.filter((e) => e.category === category) }))
    .filter((group) => group.items.length > 0);
}
