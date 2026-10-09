/**
 * Five candidate colors from a project's cover image (polish 2g, DESIGN.md 8.37), with sharp only:
 * 1 most vibrant, 2 dominant, 3 light vibrant, 4 dark vibrant, 5 muted. These are the raw colors from
 * the image; src/lib/card-colors.ts lightens each just enough for the card. Node-safe (no Vite imports),
 * so scripts/image-colors.mjs writes them to src/data/image-colors.json before every build.
 *
 * How: the image is scaled to 100 px, its opaque pixels bucketed (4 bits per channel) and the buckets
 * merged into clusters closer than .05 in OKLab. Each role then scores every cluster covering at least
 * 1% of the image (so antialiased edges never win) on how close its
 * OKLCH lightness and chroma are to the role's target, plus a little for how much of the image it
 * covers (weights as in Android's Palette and node-vibrant: lightness 6, chroma 3, share 1). A role
 * with no cluster in its range (a gray image has no vibrant color) is derived from the most vibrant
 * one at the role's lightness, so there are always five. Colors 3-5 never repeat 1 or 2; 1 and 2 are
 * the same color when the image's most vibrant color is also its biggest.
 */
import sharp from 'sharp';
import { deltaE, fromOklch, hex, oklch, rgb, type Lch, type Rgb } from './color-math.ts';

/** What each numbered image color is, in order (the CMS's "Image color 1" is the first). */
export const imageColorRoles = ['Most vibrant', 'Dominant', 'Light vibrant', 'Dark vibrant', 'Muted'] as const;

interface Cluster {
  sum: Rgb;
  count: number;
  hex: string;
  lch: Lch;
  share: number;
}

interface Role {
  L: [number, number, number];
  C: [number, number, number];
}

// Lightness and chroma: [min, target, max] in OKLCH.
const vibrant: Role = { L: [0.45, 0.65, 0.85], C: [0.08, 0.22, 0.4] };
const lightVibrant: Role = { L: [0.7, 0.84, 0.97], C: [0.06, 0.18, 0.4] };
const darkVibrant: Role = { L: [0.15, 0.38, 0.55], C: [0.06, 0.18, 0.4] };
const muted: Role = { L: [0.3, 0.6, 0.85], C: [0.015, 0.05, 0.09] };

/** A role only picks a color covering this much of the image. */
const minShare = 0.01;

const closeness = (v: number, [min, target, max]: [number, number, number]) =>
  1 - Math.abs(v - target) / Math.max(target - min, max - target);

function pick(clusters: Cluster[], role: Role, taken: Set<Cluster>): Cluster | undefined {
  const maxShare = Math.max(...clusters.map((c) => c.share));
  let best: Cluster | undefined;
  let bestScore = -Infinity;
  for (const c of clusters) {
    const [L, C] = c.lch;
    if (taken.has(c) || c.share < minShare || L < role.L[0] || L > role.L[2] || C < role.C[0] || C > role.C[2]) continue;
    const score = 6 * closeness(L, role.L) + 3 * closeness(C, role.C) + c.share / maxShare;
    if (score > bestScore) [best, bestScore] = [c, score];
  }
  return best;
}

/** A color at the role's target lightness, from another color's hue and chroma (capped to the role's). */
const derive = ([, C, h]: Lch, role: Role) => hex(fromOklch([role.L[1], Math.min(Math.max(C, 0), role.C[2]), h]));

/** The five raw candidate colors of an image (a path or the file's bytes), as #rrggbb. */
export async function extractPalette(input: string | Buffer): Promise<string[]> {
  const { data, info } = await sharp(input, { failOn: 'none' })
    .rotate()
    .resize(100, 100, { fit: 'inside' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buckets = new Map<number, { sum: Rgb; count: number }>();
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i + 3] < 128) continue;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { sum: [0, 0, 0] as Rgb, count: 0 };
    bucket.sum[0] += r;
    bucket.sum[1] += g;
    bucket.sum[2] += b;
    bucket.count++;
    buckets.set(key, bucket);
  }
  const total = [...buckets.values()].reduce((n, b) => n + b.count, 0);
  if (total === 0) throw new Error('the image has no opaque pixels');

  // Merge buckets into clusters, biggest first, so each cluster is centered on its main color.
  const avg = (sum: Rgb, count: number) => hex(sum.map((v) => v / count / 255) as Rgb);
  const clusters: Cluster[] = [];
  for (const b of [...buckets.values()].sort((x, y) => y.count - x.count)) {
    const color = avg(b.sum, b.count);
    const near = clusters.find((c) => deltaE(c.hex, color) < 0.05);
    if (near) {
      near.sum = near.sum.map((v, i) => v + b.sum[i]) as Rgb;
      near.count += b.count;
    } else {
      clusters.push({ sum: [...b.sum] as Rgb, count: b.count, hex: color, lch: [0, 0, 0], share: 0 });
    }
  }
  for (const c of clusters) {
    c.hex = avg(c.sum, c.count);
    c.lch = oklch(rgb(c.hex));
    c.share = c.count / total;
  }

  const taken = new Set<Cluster>();
  const take = (c: Cluster | undefined) => (c && taken.add(c), c);
  const dominant = clusters.reduce((a, b) => (b.count > a.count ? b : a));
  // With no vivid cluster, the most colorful one weighted by how much of the image it covers.
  const most =
    take(pick(clusters, vibrant, taken)) ??
    clusters.reduce((a, b) => (b.lch[1] * Math.sqrt(b.share) > a.lch[1] * Math.sqrt(a.share) ? b : a));
  // The other three never repeat the first two (the most vibrant color can also be the dominant one).
  taken.add(most).add(dominant);
  const light = take(pick(clusters, lightVibrant, taken));
  const dark = take(pick(clusters, darkVibrant, taken));
  const soft = take(pick(clusters, muted, taken));
  return [
    most.hex,
    dominant.hex,
    light?.hex ?? derive(most.lch, lightVibrant),
    dark?.hex ?? derive(most.lch, darkVibrant),
    soft?.hex ?? derive([0, most.lch[1] * 0.35, most.lch[2]], muted),
  ];
}
