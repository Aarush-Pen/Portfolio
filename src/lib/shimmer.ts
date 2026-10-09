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
import { fromOklab, hex, luminance, oklab, rgb, type Rgb } from './color-math';
import { color, contrast, token, translucent } from './tokens';

const lum = (c: Rgb) => luminance(hex(c));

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

/**
 * The brightest background on a card, as hex: the page under the glass at the glow's brightest spot,
 * the sheen's brightest corner and the grain, before any glare. The card colors' 3:1 is measured on it.
 */
export function cardBackground(): string {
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
  return hex(over(over(page, white, sheen), white, grain));
}

/** A glare: its color and peak alpha (0-1). */
export interface Glare {
  hex: string;
  alpha: number;
}

/** The brightest background behind a hovered card's title: the card, with the glare's peak screen-blended. */
export function titleBackground(glare: Glare): string {
  return hex(screen(rgb(cardBackground()), rgb(glare.hex), glare.alpha));
}

/** Every color the band puts on the title: text -> from -> to -> text, in OKLab, 32 steps each. */
function bandColors(from: string, to: string): string[] {
  const stops = [color('text'), color(`project-${from}`), color(`project-${to}`), color('text')].map((h) =>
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
export function shimmerContrast(from: string, to: string, accent: string) {
  const background = titleBackground(translucent(`glare-${accent}`));
  let lowest = { ratio: Infinity, color: '', background };
  for (const c of bandColors(from, to)) {
    const ratio = contrast(c, background);
    if (ratio < lowest.ratio) lowest = { ratio, color: c, background };
  }
  return lowest;
}

const warned = new Set<string>();

/** Warns at build time (once per project and pair) when the shimmer drops under 4.5:1. */
export function checkShimmer(title: string, from: string, to: string, accent: string) {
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
