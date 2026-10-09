/**
 * A project card's colors (polish 2g, DESIGN.md 8.37): its accent (glare, ring, tags) and the title
 * shimmer's two colors, from the project's choices in Pages CMS: Auto (the cover's most vibrant color),
 * one of the cover's five image colors, a preset (tokens.css), Match accent (shimmer only) or a custom
 * hex. The cover image's colors come from src/data/image-colors.json (scripts/image-colors.mjs, before
 * every build), each lightened in OKLCH just enough to reach 3:1 on the brightest card background,
 * hue kept. How the card applies them is unchanged (ProjectCard, 8.15).
 */
import type { CollectionEntry } from 'astro:content';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { cwd } from 'node:process';
import { parse } from 'yaml';
import { contrast, lightenTo } from './color-math';
import { extractPalette } from './image-palette';
import { AUTO, CUSTOM, MATCH_ACCENT, choiceLabel, colorFields } from './project-colors';
import { cardBackground, shimmerContrast, titleBackground, type Glare } from './shimmer';
import { color, projectPresets, translucent } from './tokens';

/** UI colors on the card (its accent: the ring, the tags' borders) need 3:1 (WCAG 1.4.11). */
export const CARD_CONTRAST = 3;

type Stored = Record<string, { hash: string; colors: string[] }>;

// image-colors.json is git-ignored and written by the prebuild script; until it has run (a dev server
// on a fresh clone) or when an image changed since, the colors are extracted here instead.
const files = import.meta.glob<Stored>('../data/image-colors.json', { eager: true, import: 'default' });
const stored: Stored = files['../data/image-colors.json'] ?? {};

/**
 * The cover image's file, from the project's content file (its `image` path is relative to it), the
 * way scripts/image-colors.mjs finds it. Astro's ImageMetadata has no file path for SVGs.
 */
async function coverPath(project: CollectionEntry<'projects'>): Promise<string> {
  const file = new URL(project.filePath!, `file://${cwd()}/`);
  const { image } = parse(await readFile(file, 'utf8'));
  return decodeURIComponent(new URL(image, file).pathname);
}

export interface ImageColor {
  /** As extracted from the image. */
  raw: string;
  /** Lightened just enough for 3:1 on the card (the raw color when it already has it). */
  hex: string;
  /** The adjusted color's contrast on the brightest card background. */
  ratio: number;
}

async function load(path: string): Promise<ImageColor[]> {
  const bytes = await readFile(path);
  const hash = createHash('sha1').update(bytes).digest('hex');
  const entry = Object.entries(stored).find(([key]) => path.endsWith(`/${key}`))?.[1];
  const raw = entry?.hash === hash ? entry.colors : await extractPalette(bytes);
  const background = cardBackground();
  return raw.map((c) => {
    const hex = lightenTo(c, background, CARD_CONTRAST);
    return { raw: c, hex, ratio: contrast(hex, background) };
  });
}

const cache = new Map<string, Promise<ImageColor[]>>();

/** The cover image's five colors, numbered as in the CMS (most vibrant, dominant, light vibrant, dark vibrant, muted). */
export async function imageColors(project: CollectionEntry<'projects'>): Promise<ImageColor[]> {
  const path = await coverPath(project);
  // The dev server reads the file on every render, so a replaced image shows up without a restart.
  if (import.meta.env.DEV) return load(path);
  if (!cache.has(path)) cache.set(path, load(path));
  return cache.get(path)!;
}

/**
 * A glare for any color, by the rule the preset glares follow (tokens.css): the largest 0.5% step, 7%
 * at most, that keeps the GitHub label (the darkest fixed text on a card) at 4.75:1 on the model's
 * brightest hovered card. It reproduces the measured violet, pink, orange and rose glares.
 */
export function glareAlpha(hex: string): number {
  let alpha = 0;
  for (let step = 1; step <= 14; step++) {
    if (contrast(color('github'), titleBackground({ hex, alpha: step / 200 })) >= 4.75) alpha = step / 200;
  }
  return alpha;
}

export interface CardColor {
  /** The field's choice: "auto", "accent", "image-1" to "image-5", a preset name or "custom". */
  choice: string;
  /** The choice's label in the CMS, e.g. "Image color 3". */
  label: string;
  /** The color the card uses, #rrggbb. */
  hex: string;
  /** The card's CSS for it: the preset's token when it's used as is, otherwise the hex. */
  css: string;
}

export interface CardColors {
  accent: CardColor;
  shimmerFrom: CardColor;
  shimmerTo: CardColor;
  /** The accent's glare: its peak alpha and the card's CSS for it. */
  glare: Glare & { css: string };
  /** The cover image's five colors. */
  image: ImageColor[];
}

const isPreset = (choice: string) => projectPresets.includes(choice);
const warned = new Set<string>();

/** Warns at build time, once per message (cards render more than once: the grid, All projects, /projects). */
function warn(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

async function resolve(project: CollectionEntry<'projects'>): Promise<CardColors> {
  const { data } = project;
  const image = await imageColors(project);
  const choose = (field: (typeof colorFields)[number], accent?: CardColor): CardColor => {
    const choice = data[field.field];
    const label = choiceLabel(choice);
    if (choice === MATCH_ACCENT && accent) return { ...accent, choice, label };
    if (isPreset(choice)) return { choice, label, hex: color(`project-${choice}`), css: `var(--color-project-${choice})` };
    const hex =
      choice === CUSTOM
        ? data[field.hex]!.toLowerCase()
        : image[choice === AUTO ? 0 : Number(choice.slice('image-'.length)) - 1].hex;
    return { choice, label, hex, css: hex };
  };
  const [accentField, fromField, toField] = colorFields;
  const accent = choose(accentField);
  const glare = isPreset(accent.choice)
    ? { ...translucent(`glare-${accent.choice}`), css: `var(--glare-${accent.choice})` }
    : (({ hex, alpha }) => ({ hex, alpha, css: `color-mix(in srgb, ${hex} ${+(alpha * 100).toFixed(1)}%, transparent)` }))({
        hex: accent.hex,
        alpha: glareAlpha(accent.hex),
      });
  const shimmerFrom = choose(fromField, accent);
  const shimmerTo = choose(toField, accent);
  const band = shimmerContrast(shimmerFrom.hex, shimmerTo.hex, glare);
  if (band.ratio < 4.5) {
    warn(
      `[colors] "${data.title}": the shimmer ${shimmerFrom.label} -> ${shimmerTo.label} drops to ${band.ratio.toFixed(2)}:1 ` +
        `(${band.color} on ${band.background}, needs 4.5). Pick lighter shimmer colors (DESIGN.md 8.15).`,
    );
  }
  return { accent, shimmerFrom, shimmerTo, glare, image };
}

const resolved = new Map<string, Promise<CardColors>>();

/** A project's card colors (cached per project; the dev server resolves on every render). */
export function cardColors(project: CollectionEntry<'projects'>): Promise<CardColors> {
  if (import.meta.env.DEV) return resolve(project);
  if (!resolved.has(project.id)) resolved.set(project.id, resolve(project));
  return resolved.get(project.id)!;
}
