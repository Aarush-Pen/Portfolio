/**
 * The tech stack in page order (DESIGN.md 4.5), from src/content/technologies/ (visible ones only),
 * grouped by the tech groups in src/content/tech-groups/, in their order. Each logo is found in the
 * icon sets at build time (src/lib/tech-icons.ts: Devicon, then Simple Icons, then a neutral glyph) and
 * inlined in its own colors; nothing ships to the browser. The marks belong to their owners.
 */
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { FALLBACK, resolveTechIcon, type IconSet } from './tech-icons';
import { getTechnologies, type Technology } from './technologies';
import { color, contrast, lightColor } from './tokens';

/** One technology's fields (src/content/technologies/<file>.yml). */
type Tech = Technology['data'];

/**
 * The SVG's viewBox and inner markup, ready to inline. Gradient ids get a per-logo prefix: inlined
 * logos share one document, and Python's and Astro's both use id="a".
 */
function parse(svg: string, icon: string) {
  const root = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(
    svg.replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->/g, '').trim(),
  );
  const viewBox = root && /\bviewBox="([^"]+)"/.exec(root[1])?.[1];
  if (!root || !viewBox) throw new Error(`Tech stack: the ${icon} logo needs an <svg> with a viewBox`);
  if (/<(script|style|foreignObject)\b/i.test(root[2])) {
    throw new Error(`Tech stack: the ${icon} logo has <script>, <style> or <foreignObject>; set another icon override`);
  }
  const prefix = `tech-${icon.replace(/[^a-z0-9-]/gi, '-')}-`;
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
 * In the light theme it's the pale ones that vanish (a white logo), so the same count runs against the light chip,
 * with a lower bar: yellow and cyan marks are faint by the numbers, but read fine on cream.
 */
const FAINT_RATIO = 1.5;
const PALE_RATIO = 1.12;
const PLATE_SHARE = 0.5;

/** Share of the logo's painted pixels under `ratio` against the chip (0 to 1). */
async function faintShare(svg: string, chip: string, ratio: number): Promise<number> {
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
    if (contrast(hex, chip) < ratio) faint++;
  }
  return painted ? faint / painted : 1;
}

export interface TechEntry extends Tech {
  logo: {
    /** Which set the logo came from; "fallback" is the neutral glyph (drawn in the text color). */
    set: IconSet;
    /** "devicon:python-original", "simple-icons:springboot" or "fallback" (npm run icons:check). */
    label: string;
    viewBox: string;
    /** Inner SVG markup, ids prefixed. */
    body: string;
    /** Too dark for the chip: show it on a white plate. */
    plate: boolean;
    /** Too pale for the light theme's chip: show it on a dark plate there. */
    darkPlate: boolean;
    /** Share of the logo under 1.5:1 against the chip. */
    faint: number;
  };
}

const warned = new Set<string>();
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[tech] warning: ${message}`);
}

async function resolve(tech: Tech): Promise<TechEntry> {
  let icon = resolveTechIcon(tech.name, tech.icon);
  if (icon.overrideMissed) {
    warnOnce(`"${tech.name}": the icon override "${icon.overrideMissed}" isn't in Simple Icons or Devicon; using ${icon.label}`);
  }
  if (icon.set === 'fallback') {
    warnOnce(
      `no logo for "${tech.name}" in Devicon or Simple Icons, so it shows the plain code glyph. Set its icon override to a slug from https://simpleicons.org (or devicon:<name> from https://devicon.dev).`,
    );
  }
  // An icon file that can't be inlined safely shows the glyph instead of failing the build.
  let markup: ReturnType<typeof parse>;
  try {
    markup = parse(icon.svg, icon.label);
  } catch (error) {
    warnOnce(`"${tech.name}": ${(error as Error).message}. Showing the plain code glyph.`);
    icon = FALLBACK;
    markup = parse(icon.svg, icon.label);
  }
  // The glyph draws in the chip's text color, so it never needs a plate.
  const faint = icon.set === 'fallback' ? 0 : await faintShare(icon.svg, color('surface'), FAINT_RATIO);
  const pale = icon.set === 'fallback' ? 0 : await faintShare(icon.svg, lightColor('surface'), PALE_RATIO);
  return {
    ...tech,
    logo: { set: icon.set, label: icon.label, ...markup, plate: faint > PLATE_SHARE, darkPlate: pale > PLATE_SHARE, faint },
  };
}

export interface TechGroup {
  /** The group's file name, e.g. "frameworks.yml": what a technology's `group` stores. */
  id: string;
  /** The group's heading. */
  name: string;
  items: TechEntry[];
}

/** Chips in a group, and the groups themselves: by `order`, then by name. */
export const byOrder = (a: { order: number; name: string }, b: { order: number; name: string }) =>
  a.order - b.order || a.name.localeCompare(b.name, 'en');

/**
 * The Tech stack: the visible groups by `order`, each with its visible technologies by `order`. Groups with
 * none are left out. A hidden group hides its technologies here only: projects still tag them. Loaded
 * once per build (the section and the Person structured data both read it).
 */
export function getTechGroups(): Promise<TechGroup[]> {
  techGroups ??= loadTechGroups();
  return techGroups;
}

let techGroups: Promise<TechGroup[]> | undefined;

async function loadTechGroups(): Promise<TechGroup[]> {
  const groups = (await getCollection('techGroups')).sort((a, b) => byOrder(a.data, b.data));
  const technologies = [...(await getTechnologies()).values()];
  // cms:check stops a build on this first; this covers `npm run dev`, which doesn't run it.
  const known = new Set(groups.map((group) => group.id));
  for (const { id, data } of technologies) {
    if (!known.has(data.group.id)) {
      throw new Error(
        `Technology "${data.name}" (src/content/technologies/${id}): its group "${data.group.id}" doesn't exist in src/content/tech-groups/. Pick another group for ${data.name} in Pages CMS (Technologies).`,
      );
    }
  }
  const shown = new Set(groups.filter((group) => group.data.visible).map((group) => group.id));
  const visible = technologies.map((entry) => entry.data).filter((tech) => tech.visible && shown.has(tech.group.id));
  const entries = await Promise.all(visible.sort(byOrder).map(resolve));
  return groups
    .filter((group) => shown.has(group.id))
    .map(({ id, data }) => ({ id, name: data.name, items: entries.filter((e) => e.group.id === id) }))
    .filter((group) => group.items.length > 0);
}
