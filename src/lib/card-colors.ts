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
import { contrast, darkenTo, fromOklch, hex, lightenTo, oklch, rgb } from './color-math';
import { extractPalette } from './image-palette';
import { AUTO, CUSTOM, MATCH_ACCENT, choiceLabel, colorFields } from './project-colors';
import { cardBackground, lightShimmerContrast, lightTitleBackground, shimmerContrast, textBackground, titleBackground, type Glare } from './shimmer';
import { color, lightColor, projectPresets, translucent } from './tokens';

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

/** The least a glare may be: under this, hovering a card hardly lights it. */
const MIN_GLARE = 0.03;

/**
 * A glare for any color, by the rule the preset glares follow (tokens.css): the largest 0.5% step, 7% at most,
 * that keeps 4.5:1 for the card's gray text (the role line, the highest of it) and for the GitHub label in its
 * green. That label is the darkest text on a card, and only while the pointer is on it, so for a bright color it
 * gives way at MIN_GLARE; the gray text never does.
 */
export function glareAlpha(hex: string): number {
  let alpha = 0;
  for (let step = 1; step <= 14; step++) {
    const glare = { hex, alpha: step / 200 };
    const gray = contrast(color('text-subtle'), textBackground(glare, 0.25)) >= 4.5;
    const green = contrast(color('github'), textBackground(glare, 0.5)) >= 4.5;
    if (gray && (green || glare.alpha <= MIN_GLARE)) alpha = glare.alpha;
  }
  return alpha;
}

export interface CardColor {
  /** The field's choice: "auto", "accent", "image-1" to "image-5", a preset name or "custom". */
  choice: string;
  /** The choice's label in the CMS, e.g. "Image color 3". */
  label: string;
  /** What the choice gives before any adjustment (an image color as /preview/colors lists it). */
  picked: string;
  /** The color the card uses, #rrggbb: `picked`, lightened when it needed more contrast. */
  hex: string;
  /** The card's CSS for it: the preset's token when it's used as is, otherwise the hex. */
  css: string;
}

/** A card's colors in the light theme, as hex. */
export interface LightCardColors {
  accent: string;
  shimmerFrom: string;
  shimmerTo: string;
  glare: Glare;
}

/** The glare's peak in the light theme: a soft tint. */
const LIGHT_GLARE = 0.1;
/** The accent in the light theme: deeper than the 3:1 it needs, so a frame holds its color against the cream. */
const LIGHT_ACCENT = 6;
/** The most chroma a card's color keeps there: past it, a screen color glares on paper. */
const LIGHT_CHROMA = 0.19;
const inked = (c: string) => {
  const [L, C, h] = oklch(rgb(c));
  return hex(fromOklch([L, Math.min(C, LIGHT_CHROMA), h]));
};

export interface CardColors {
  /** The same picks for the light theme: calmer where they're very vivid, then darkened in OKLCH just enough, hue kept. */
  light: LightCardColors;
  accent: CardColor;
  shimmerFrom: CardColor;
  shimmerTo: CardColor;
  /** The accent's glare: its peak alpha and the card's CSS for it. */
  glare: Glare & { css: string };
  /** The cover image's five colors. */
  image: ImageColor[];
  /** The shimmer band's lowest contrast over the sweep (4.5 or more). */
  bandRatio: number;
}

/** Shimmer colors are title text: 4.5:1 at every frame of the sweep (WCAG 1.4.3). */
export const SHIMMER_CONTRAST = 4.5;

const isPreset = (choice: string) => projectPresets.includes(choice);
const warned = new Set<string>();

/** Warns at build time, once per message (cards render more than once: the Projects section, All projects, /projects). */
function warn(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/** The color as the card uses it: `hex`, and the preset's token only while it's unchanged. */
const withHex = (c: CardColor, hex: string): CardColor => (hex === c.hex ? c : { ...c, hex, css: hex });

/**
 * Auto and Match accent mean "the image's (or the accent's) hue, as light as this use needs", so their
 * adjustments are silent; every other pick that had to change warns, naming the project and the field.
 */
const announces = (c: CardColor) => c.choice !== AUTO && c.choice !== MATCH_ACCENT;

async function resolve(project: CollectionEntry<'projects'>): Promise<CardColors> {
  const { data } = project;
  const where = `"${data.title}" (src/content/projects/${project.id}.yml)`;
  const image = await imageColors(project);
  const choose = (field: (typeof colorFields)[number], accent?: CardColor): CardColor => {
    const choice = data[field.field];
    const label = choiceLabel(choice);
    if (choice === MATCH_ACCENT && accent) return { ...accent, choice, label };
    if (isPreset(choice)) {
      const hex = color(`project-${choice}`);
      return { choice, label, picked: hex, hex, css: `var(--color-project-${choice})` };
    }
    const hex =
      choice === CUSTOM
        ? data[field.hex]!.toLowerCase()
        : image[choice === AUTO ? 0 : Number(choice.slice('image-'.length)) - 1].hex;
    return { choice, label, picked: hex, hex, css: hex };
  };
  const [accentField, fromField, toField] = colorFields;

  // The accent: 3:1 on the brightest card (presets and image colors already have it).
  const background = cardBackground();
  let accent = choose(accentField);
  accent = withHex(accent, lightenTo(accent.hex, background, CARD_CONTRAST));
  if (accent.hex !== accent.picked && announces(accent)) {
    warn(
      `[colors] warning: ${where} ${accentField.label}: ${accent.label} ${accent.picked} is ` +
        `${contrast(accent.picked, background).toFixed(2)}:1 on the card (needs ${CARD_CONTRAST}); using ${accent.hex} ` +
        `(${contrast(accent.hex, background).toFixed(2)}:1), lightened in OKLCH with its hue kept.`,
    );
  }
  const glare = isPreset(accent.choice) && accent.hex === accent.picked
    ? { ...translucent(`glare-${accent.choice}`), css: `var(--glare-${accent.choice})` }
    : (({ hex, alpha }) => ({ hex, alpha, css: `color-mix(in srgb, ${hex} ${+(alpha * 100).toFixed(1)}%, transparent)` }))({
        hex: accent.hex,
        alpha: glareAlpha(accent.hex),
      });

  // The shimmer: both colors at 4.5:1 on the hovered title's brightest background, then, if the band
  // between them still dips (it runs through OKLab), both a little lighter until every frame has it.
  const title = titleBackground(glare);
  const picks = [choose(fromField, accent), choose(toField, accent)];
  let [shimmerFrom, shimmerTo] = picks;
  let band = shimmerContrast(shimmerFrom.hex, shimmerTo.hex, glare);
  for (let target = SHIMMER_CONTRAST; band.ratio < SHIMMER_CONTRAST && target < 21; target += 0.05) {
    shimmerFrom = withHex(picks[0], lightenTo(picks[0].hex, title, target));
    shimmerTo = withHex(picks[1], lightenTo(picks[1].hex, title, target));
    band = shimmerContrast(shimmerFrom.hex, shimmerTo.hex, glare);
  }
  for (const [field, c] of [[fromField, shimmerFrom], [toField, shimmerTo]] as const) {
    if (c.hex !== c.picked && announces(c)) {
      warn(
        `[colors] warning: ${where} ${field.label}: ${c.label} ${c.picked} is ${contrast(c.picked, title).toFixed(2)}:1 ` +
          `behind a hovered title (needs ${SHIMMER_CONTRAST} at every frame); using ${c.hex}, lightened in OKLCH with its hue kept.`,
      );
    }
  }

  // The light theme, from the picks before they were lightened for the dark card.
  const original = (field: (typeof colorFields)[number], from?: string): string => {
    const choice = data[field.field];
    if (choice === MATCH_ACCENT && from) return from;
    if (isPreset(choice)) return color(`project-${choice}`);
    if (choice === CUSTOM) return data[field.hex]!.toLowerCase();
    return image[choice === AUTO ? 0 : Number(choice.slice('image-'.length)) - 1].raw;
  };
  const rawAccent = inked(original(accentField));
  const lightGlare = { hex: darkenTo(rawAccent, lightColor('bg'), LIGHT_ACCENT), alpha: LIGHT_GLARE };
  const lightTitle = lightTitleBackground(lightGlare);
  const rawBand = [original(fromField, rawAccent), original(toField, rawAccent)].map(inked);
  let lightBand = ['', ''];
  for (let target = SHIMMER_CONTRAST; target < 21; target += 0.05) {
    lightBand = rawBand.map((c) => darkenTo(c, lightTitle, target));
    if (lightShimmerContrast(lightBand[0], lightBand[1], lightGlare).ratio >= SHIMMER_CONTRAST) break;
  }
  const light = { accent: lightGlare.hex, glare: lightGlare, shimmerFrom: lightBand[0], shimmerTo: lightBand[1] };
  return { light, accent, shimmerFrom, shimmerTo, glare, image, bandRatio: band.ratio };
}

const resolved = new Map<string, Promise<CardColors>>();

/** A project's card colors (cached per project; the dev server resolves on every render). */
export function cardColors(project: CollectionEntry<'projects'>): Promise<CardColors> {
  if (import.meta.env.DEV) return resolve(project);
  if (!resolved.has(project.id)) resolved.set(project.id, resolve(project));
  return resolved.get(project.id)!;
}
