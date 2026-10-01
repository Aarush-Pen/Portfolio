/**
 * Experience logos (DESIGN.md 4.3): fits any uploaded logo into a circle at build time.
 *
 * One model for both modes: a zoom and an offset applied to the image as uploaded.
 * - zoom: percent. 100 = the image's longer side equals the circle's diameter.
 * - offsetX / offsetY: how far the image's center sits from the circle's center, as a percent of
 *   the diameter. + is right / down.
 * Manual mode takes the numbers from the entry. Auto mode computes them from the pixels, so
 * /preview/logos can show auto's result in manual terms.
 *
 * The image service (src/lib/logo-image-service.ts) calls composeLogo() for every size in the
 * srcset; components call resolveLogo().
 */
import type { ImageMetadata } from 'astro';
import type { CollectionEntry } from 'astro:content';
import sharp from 'sharp';

/** Auto mode keeps the logo this far inside the circle's edge, as a share of the diameter. */
export const AUTO_INSET = 0.1;
/** Alpha at or below this counts as empty. */
const ALPHA_EMPTY = 8;
/** Largest channel difference that still counts as the same color (JPEG noise, antialiasing). */
const COLOR_TOLERANCE = 16;
/** Share of the edge pixels that must be empty or one color to trim that border. */
const EDGE_SHARE = 0.98;
/** Analysis runs on a copy at most this many pixels on its longer side. */
const ANALYSIS_SIZE = 1024;

export interface LogoPlacement {
  zoom: number;
  offsetX: number;
  offsetY: number;
  /** Color (rrggbb) that fills the circle around the image, or null to leave it transparent. */
  fill: string | null;
}

/** What surrounds the logo: nothing, one solid color, or a photo / gradient (no trim). */
export type LogoEdge = 'transparent' | 'solid' | 'busy';
export type LogoPlate = 'white' | 'dark' | 'none';

interface Analysis {
  /** The file's size as displayed (EXIF orientation applied). */
  width: number;
  height: number;
  edge: LogoEdge;
  hasTransparency: boolean;
  placement: LogoPlacement;
}

export interface ResolvedLogo {
  src: ImageMetadata;
  /** File name, for /preview/logos. */
  name: string;
  width: number;
  height: number;
  fit: 'auto' | 'manual';
  /** Set in auto mode: which border was trimmed. */
  edge?: LogoEdge;
  hasTransparency: boolean;
  placement: LogoPlacement;
  /** The background setting as written in the entry, and the plate it resolves to. */
  backgroundSetting: 'auto' | LogoPlate;
  background: LogoPlate;
}

type LogoFields = Pick<
  CollectionEntry<'experience'>['data'],
  'logo' | 'logoFit' | 'logoZoom' | 'logoOffsetX' | 'logoOffsetY' | 'logoBackground'
>;

/**
 * Decodes an image to raw RGBA with its orientation applied. Raster images are scaled up to at
 * least `minSize` on the longer side, or down to `maxSize`; SVGs are drawn at that size, and at
 * least at ANALYSIS_SIZE.
 */
async function decode(input: Uint8Array | string, minSize = 0, maxSize = Infinity) {
  const meta = await sharp(input).metadata();
  const isSvg = meta.format === 'svg';
  const [w, h] =
    (meta.orientation ?? 1) >= 5 ? [meta.height ?? 1, meta.width ?? 1] : [meta.width ?? 1, meta.height ?? 1];
  const longer = Math.max(w, h);
  const target = Math.min(Math.max(isSvg ? ANALYSIS_SIZE : longer, minSize), maxSize);
  // An SVG is drawn at the density that gives the target size (72 dpi = its own size).
  const density = isSvg ? Math.min(72 * (target / longer), 9600) : undefined;
  let image = sharp(input, { failOn: 'none', ...(density && { density }) }).rotate();
  if (!isSvg && target !== longer) {
    const scale = target / longer;
    image = image.resize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), {
      kernel: 'lanczos3',
    });
  }
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return {
    data,
    raw: { width: info.width, height: info.height, channels: 4 as const },
    /** The file's own size, oriented (an SVG's at 72 dpi). */
    source: { width: w, height: h },
  };
}

const hex = (r: number, g: number, b: number) =>
  [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Classifies the border, finds the content and computes the auto placement. */
async function analyze(path: string): Promise<Analysis> {
  const { data, raw, source } = await decode(path, 0, ANALYSIS_SIZE);
  const { width: w, height: h } = raw;
  const at = (x: number, y: number) => (y * w + x) * 4;

  let hasTransparency = false;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255 - ALPHA_EMPTY) {
      hasTransparency = true;
      break;
    }
  }

  // The outer ring of pixels decides what counts as background.
  const ring: number[] = [];
  for (let x = 0; x < w; x++) ring.push(at(x, 0), at(x, h - 1));
  for (let y = 1; y < h - 1; y++) ring.push(at(0, y), at(w - 1, y));
  const share = (test: (i: number) => boolean) => ring.filter(test).length / ring.length;
  const empty = (i: number) => data[i + 3] <= ALPHA_EMPTY;

  let edge: LogoEdge = 'busy';
  let isContent = (_i: number) => true;
  let fill: string | null = null;
  if (share(empty) >= EDGE_SHARE) {
    edge = 'transparent';
    isContent = (i) => !empty(i);
  } else {
    const opaque = ring.filter((i) => !empty(i));
    const [r, g, b] = [0, 1, 2].map((c) => median(opaque.map((i) => data[i + c])));
    const near = (i: number) =>
      Math.max(Math.abs(data[i] - r), Math.abs(data[i + 1] - g), Math.abs(data[i + 2] - b)) <=
      COLOR_TOLERANCE;
    if (share((i) => !empty(i) && near(i)) >= EDGE_SHARE) {
      edge = 'solid';
      fill = hex(r, g, b);
      isContent = (i) => !empty(i) && !near(i);
    }
  }

  const longer = Math.max(w, h);
  const round = (n: number) => Math.round(n * 100) / 100 || 0;
  const cover: LogoPlacement = { zoom: round((longer / Math.min(w, h)) * 100), offsetX: 0, offsetY: 0, fill };

  // Bounding box of the content.
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  if (edge !== 'busy') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isContent(at(x, y))) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  // A photo or gradient fills the circle; so does an image with nothing on its background.
  if (edge === 'busy' || x1 < 0) {
    return { ...source, edge, hasTransparency, placement: cover };
  }

  // Center on the bounding box and fit the content's farthest pixel corner inside the circle, so
  // round marks fill it and square marks fit by their diagonal.
  const cx = (x0 + x1 + 1) / 2;
  const cy = (y0 + y1 + 1) / 2;
  let farthest = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!isContent(at(x, y))) continue;
      const dx = Math.max(Math.abs(x - cx), Math.abs(x + 1 - cx));
      const dy = Math.max(Math.abs(y - cy), Math.abs(y + 1 - cy));
      farthest = Math.max(farthest, dx * dx + dy * dy);
    }
  }
  const zoom = ((0.5 - AUTO_INSET) * longer) / Math.sqrt(farthest);
  return {
    ...source,
    edge,
    hasTransparency,
    placement: {
      zoom: round(zoom * 100),
      offsetX: round(((w / 2 - cx) / longer) * zoom * 100),
      offsetY: round(((h / 2 - cy) / longer) * zoom * 100),
      fill,
    },
  };
}

const analyses = new Map<string, Promise<Analysis>>();

/**
 * analyze(), once per file in a build (every page and size that shows a logo asks for it). The dev
 * server analyzes on every render, so a replaced file shows up without a restart.
 */
function analyzeCached(path: string) {
  if (import.meta.env.DEV) return analyze(path);
  if (!analyses.has(path)) analyses.set(path, analyze(path));
  return analyses.get(path)!;
}

/** Astro's own getImage() reads the source file from this hidden ImageMetadata property. */
function sourcePath(image: ImageMetadata): string {
  const path = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!path) {
    throw new Error(
      'Experience logo: Astro no longer exposes the image file path (ImageMetadata.fsPath). ' +
        'Update sourcePath() in src/lib/logo.ts.',
    );
  }
  return path;
}

/** Where a logo sits in its circle and on which plate, or undefined when the entry has none. */
export async function resolveLogo(data: LogoFields): Promise<ResolvedLogo | undefined> {
  if (!data.logo) return undefined;
  const path = sourcePath(data.logo);
  const analysis = await analyzeCached(path);
  const auto = data.logoFit === 'auto';
  const placement: LogoPlacement = auto
    ? analysis.placement
    : { zoom: data.logoZoom, offsetX: data.logoOffsetX, offsetY: data.logoOffsetY, fill: null };
  const background: LogoPlate =
    data.logoBackground !== 'auto'
      ? data.logoBackground
      : analysis.hasTransparency
        ? 'white'
        : 'none';
  return {
    src: data.logo,
    name: path.split('/').pop() ?? path,
    width: analysis.width,
    height: analysis.height,
    fit: data.logoFit,
    edge: auto ? analysis.edge : undefined,
    hasTransparency: analysis.hasTransparency,
    placement,
    backgroundSetting: data.logoBackground,
    background,
  };
}

/**
 * getImage() options for a logo's square at `size` px, 1x/2x/3x. The same options give the same
 * files, so /preview/logos shows exactly what the page ships.
 */
export function logoImageOptions(logo: ResolvedLogo, size: number) {
  return {
    src: logo.src,
    width: size,
    height: size,
    densities: [1, 2, 3],
    format: 'webp' as const,
    logo: formatPlacement(logo.placement),
  };
}

/** The image service's `logo` param: "zoom,offsetX,offsetY,fill". */
export function formatPlacement({ zoom, offsetX, offsetY, fill }: LogoPlacement): string {
  return [zoom, offsetX, offsetY, fill ?? 'none'].join(',');
}

export function parsePlacement(param: string): LogoPlacement {
  const [zoom, offsetX, offsetY, fill] = param.split(',');
  const placement = {
    zoom: Number(zoom),
    offsetX: Number(offsetX),
    offsetY: Number(offsetY),
    fill: fill === 'none' ? null : fill,
  };
  const valid =
    placement.zoom > 0 &&
    placement.zoom <= 10000 &&
    Math.abs(placement.offsetX) <= 10000 &&
    Math.abs(placement.offsetY) <= 10000 &&
    (placement.fill === null || /^[0-9a-f]{6}$/.test(placement.fill ?? ''));
  if (!valid) throw new Error(`Experience logo: invalid placement "${param}"`);
  return placement;
}

/**
 * The circle's square, `size` px wide, as lossless webp (flat colors and thin strokes blur under
 * lossy compression). The circle itself is cut by CSS.
 */
export async function composeLogo(
  input: Uint8Array,
  size: number,
  { zoom, offsetX, offsetY, fill }: LogoPlacement,
): Promise<Uint8Array> {
  // The output square covers 100 / zoom of the image's longer side. Work at a scale where that is
  // at least 4x the output, so rounding the crop to whole pixels moves the logo under 1/8 px.
  const { data, raw } = await decode(input, Math.ceil((4 * size * zoom) / 100));
  const { width: w, height: h } = raw;
  const span = (Math.max(w, h) * 100) / zoom;
  const left = Math.round(w / 2 - span / 2 - (offsetX / 100) * span);
  const top = Math.round(h / 2 - span / 2 - (offsetY / 100) * span);
  const side = Math.max(1, Math.round(span));

  // Pad the image (with the fill color, or transparent) so the crop is inside it.
  const pad = {
    left: Math.max(0, -left),
    top: Math.max(0, -top),
    right: Math.max(0, left + side - w),
    bottom: Math.max(0, top + side - h),
  };
  const background = fill
    ? { r: parseInt(fill.slice(0, 2), 16), g: parseInt(fill.slice(2, 4), 16), b: parseInt(fill.slice(4, 6), 16), alpha: 1 }
    : { r: 0, g: 0, b: 0, alpha: 0 };
  const padded = await sharp(data, { raw }).extend({ ...pad, background }).raw().toBuffer();
  const paddedRaw = { width: w + pad.left + pad.right, height: h + pad.top + pad.bottom, channels: 4 as const };

  return sharp(padded, { raw: paddedRaw })
    .extract({ left: left + pad.left, top: top + pad.top, width: side, height: side })
    .resize(size, size, { kernel: 'lanczos3' })
    .webp({ lossless: true })
    .toBuffer();
}
