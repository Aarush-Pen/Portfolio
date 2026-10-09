/**
 * A project card's colors (polish 2g, DESIGN.md 8.37). The cover image's five candidate colors come
 * from src/data/image-colors.json (scripts/image-colors.mjs, before every build), each lightened in
 * OKLCH just enough to reach 3:1 on the brightest card background, hue kept.
 */
import type { ImageMetadata } from 'astro';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { contrast, lightenTo } from './color-math';
import { extractPalette } from './image-palette';
import { cardBackground } from './shimmer';

/** UI colors on the card (its accent: the ring, the tags' borders) need 3:1 (WCAG 1.4.11). */
export const CARD_CONTRAST = 3;

type Stored = Record<string, { hash: string; colors: string[] }>;

// image-colors.json is git-ignored and written by the prebuild script; until it has run (a dev server
// on a fresh clone) or when an image changed since, the colors are extracted here instead.
const files = import.meta.glob<Stored>('../data/image-colors.json', { eager: true, import: 'default' });
const stored: Stored = files['../data/image-colors.json'] ?? {};

/** Astro's own getImage() reads the source file from this hidden ImageMetadata property (as logo.ts). */
function sourcePath(image: ImageMetadata): string {
  const path = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!path) throw new Error('Project colors: Astro no longer exposes ImageMetadata.fsPath. Update src/lib/card-colors.ts.');
  return path;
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
export function imageColors(image: ImageMetadata): Promise<ImageColor[]> {
  const path = sourcePath(image);
  // The dev server reads the file on every render, so a replaced image shows up without a restart.
  if (import.meta.env.DEV) return load(path);
  if (!cache.has(path)) cache.set(path, load(path));
  return cache.get(path)!;
}
