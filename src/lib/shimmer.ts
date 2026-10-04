/**
 * The project title shimmer's contrast check (DESIGN.md 8.15). The band sweeps text -> shimmerFrom ->
 * shimmerTo -> text through the letters (OKLab), so over the sweep every color of that gradient sits
 * on the title at some frame. Each one is checked against the brightest background a hovered card's
 * title can have, and the build warns about any pair under 4.5:1 (WCAG AA for normal text).
 *
 * The background is modeled the way browsers composite, in sRGB, from the tokens: black page, the
 * cursor glow's brightest spot behind the card while it's hovered (its soft fill, plus two crossing lit
 * lines as the glass's blur leaves them, below), the glass's sheen at its brightest (the top-left
 * corner's), the grain's specks taken as white, then the accent glare's peak, screen-blended. The text itself isn't lightened by the
 * glare here, so the model errs on the safe side. qa/polish-2a/contrast.mjs checks it against rendered
 * pixels.
 */
import { color, contrast, token, translucent } from './tokens';
import { shimmerTokens, type ProjectAccent, type ShimmerName } from './project-colors';

type Rgb = [number, number, number];

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const hex = (c: Rgb) =>
  '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const lum = (c: Rgb) => contrast(hex(c), '#000000');

// sRGB <-> OKLab (Björn Ottosson's matrices), for the gradient's own interpolation space.
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function oklab(c: Rgb): Rgb {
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

function fromOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => toGamma(Math.min(1, Math.max(0, v)))) as Rgb;
}

/** `top` at `alpha` over `base` (sRGB "over", as browsers blend). */
const over = (base: Rgb, top: Rgb, alpha: number): Rgb => base.map((v, i) => v + (top[i] - v) * alpha) as Rgb;

/** `top` at `alpha`, screen-blended onto `base`. */
const screen = (base: Rgb, top: Rgb, alpha: number): Rgb => base.map((v, i) => v + alpha * top[i] * (1 - v)) as Rgb;

/**
 * What's left of a 1 px line under the glass's blur, at its center: a Gaussian with the blur as its
 * standard deviation (CSS blur()) spreads the line to 1 / (sqrt(2 pi) sigma) of its strength, 2.7% at
 * 15 px.
 */
const blurredLine = () => 1 / (Math.sqrt(2 * Math.PI) * parseFloat(token('glass-card-blur')));

/** The brightest background behind a hovered card's title, as hex. */
export function titleBackground(accent: ProjectAccent): string {
  // The page: black, plus the glow's brightest spot under the glass (the soft fill and two crossing
  // lit lines, blurred), whichever color.
  const page = (['pink', 'purple', 'blue', 'cyan'] as const)
    .map((name) => {
      const fill = translucent(`glow-fill-${name}`);
      const line = translucent(`glow-line-${name}`);
      const lit = Math.min(1, 2 * blurredLine()) * line.alpha;
      return over(over(rgb(color('bg')), rgb(fill.hex), fill.alpha), rgb(line.hex), lit);
    })
    .sort((a, b) => lum(b) - lum(a))[0];
  const white: Rgb = [1, 1, 1];
  const sheen = parseFloat(token('glass-card-sheen-start'));
  const grain = parseFloat(token('glass-card-grain-opacity'));
  const glare = translucent(`glare-${accent}`);
  const glass = over(over(page, white, sheen), white, grain);
  return hex(screen(glass, rgb(glare.hex), glare.alpha));
}

/** Every color the band puts on the title: text -> from -> to -> text, in OKLab, 32 steps each. */
function bandColors(from: ShimmerName, to: ShimmerName): string[] {
  const stops = [color('text'), color(shimmerTokens[from]), color(shimmerTokens[to]), color('text')].map((h) =>
    oklab(rgb(h)),
  );
  const out: string[] = [];
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      out.push(hex(fromOklab(stops[k].map((v, j) => v + (stops[k + 1][j] - v) * t) as Rgb)));
    }
  }
  return out;
}

/** The band's lowest contrast on the card's brightest background, and the color where it happens. */
export function shimmerContrast(from: ShimmerName, to: ShimmerName, accent: ProjectAccent) {
  const background = titleBackground(accent);
  let lowest = { ratio: Infinity, color: '', background };
  for (const c of bandColors(from, to)) {
    const ratio = contrast(c, background);
    if (ratio < lowest.ratio) lowest = { ratio, color: c, background };
  }
  return lowest;
}

const warned = new Set<string>();

/** Warns at build time (once per project and pair) when the shimmer drops under 4.5:1. */
export function checkShimmer(title: string, from: ShimmerName, to: ShimmerName, accent: ProjectAccent) {
  const key = `${title}|${from}|${to}|${accent}`;
  if (warned.has(key)) return;
  warned.add(key);
  const { ratio, color: c, background } = shimmerContrast(from, to, accent);
  if (ratio < 4.5) {
    console.warn(
      `[shimmer] "${title}": ${from} -> ${to} on a ${accent} card drops to ${ratio.toFixed(2)}:1 ` +
        `(${c} on ${background}, needs 4.5). Pick lighter shimmer colors (DESIGN.md 8.15).`,
    );
  }
}
