/**
 * Color math with no imports, so the build scripts (Node) and the site (Vite) share it: sRGB <-> OKLab
 * <-> OKLCH (Björn Ottosson's matrices), the gamut, WCAG contrast, and lightening a color in OKLCH
 * until it reaches a contrast ratio, keeping its hue (polish 2g, DESIGN.md 8.37).
 */

/** sRGB channels, 0-1. */
export type Rgb = [number, number, number];
/** OKLab: L 0-1, a and b about -0.4 to 0.4. */
export type Lab = [number, number, number];
/** OKLCH: L 0-1, C 0-0.4, h in degrees. */
export type Lch = [number, number, number];

/** `#rrggbb` (any case) to sRGB channels. */
export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

/** sRGB channels to `#rrggbb`, lowercase, clamped. */
export const hex = (c: Rgb) =>
  '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export function oklab(c: Rgb): Lab {
  const [r, g, b] = c.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab to linear sRGB, unclamped (a channel outside 0-1 is out of gamut). */
function linearFromOklab([L, a, b]: Lab): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** OKLab to sRGB, each channel clamped to the gamut. */
export const fromOklab = (lab: Lab): Rgb =>
  linearFromOklab(lab).map((v) => toGamma(Math.min(1, Math.max(0, v)))) as Rgb;

export function oklch(c: Rgb): Lch {
  const [L, a, b] = oklab(c);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [L, Math.hypot(a, b), h < 0 ? h + 360 : h];
}

const labOf = ([L, C, h]: Lch): Lab => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];

const inGamut = (lch: Lch) => linearFromOklab(labOf(lch)).every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/**
 * OKLCH to sRGB. Out of gamut, the chroma drops (lightness and hue kept) to the most the sRGB gamut
 * holds at that lightness and hue, so a lightened vivid color stays the same hue instead of skewing.
 */
export function fromOklch([L, C, h]: Lch): Rgb {
  if (inGamut([L, C, h])) return fromOklab(labOf([L, C, h]));
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut([L, mid, h])) lo = mid;
    else hi = mid;
  }
  return fromOklab(labOf([L, lo, h]));
}

/** Distance in OKLab (ΔE OK): about .02 is barely visible, .1 clearly different. */
export function deltaE(a: string, b: string): number {
  const [x, y] = [oklab(rgb(a)), oklab(rgb(b))];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** WCAG 2.2 relative luminance of a #rrggbb color. */
export function luminance(color: string): number {
  const [r, g, b] = rgb(color).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.2 contrast ratio between two #rrggbb colors (1 to 21). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The color with the least extra OKLCH lightness (same hue, chroma kept where the gamut allows) that
 * reaches `target`:1 against `background`, a darker color. Returns the color unchanged when it
 * already does. Ratios are checked on the rounded #rrggbb, so the result really measures `target`.
 */
export const lightenTo = (color: string, background: string, target: number) => toContrast(color, background, target, 1);

/** The same the other way, for a light background: the least darkening that reaches `target`:1. */
export const darkenTo = (color: string, background: string, target: number) => toContrast(color, background, target, 0);

function toContrast(color: string, background: string, target: number, end: 0 | 1): string {
  if (contrast(color, background) >= target) return color.toLowerCase();
  const [L0, C, h] = oklch(rgb(color));
  const at = (L: number) => hex(fromOklch([L, C, h]));
  let lo = L0;
  let hi: number = end;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (contrast(at(mid), background) >= target) hi = mid;
    else lo = mid;
  }
  return at(hi);
}
