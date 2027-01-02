/**
 * The project card's contrast model (DESIGN.md 8.15, 8.37). The title shimmer's band sweeps text ->
 * shimmerFrom -> shimmerTo -> text through the letters (OKLab), so over the sweep every color of that
 * gradient sits on the title at some frame. Each one is checked against the brightest background a
 * hovered card's title can have; src/lib/card-colors.ts lightens the pair until every frame has 4.5:1
 * (WCAG AA for normal text), and measures the accent's 3:1 on the card before the glare.
 *
 * The background is modeled the way browsers composite, in sRGB, from the tokens: the page (the
 * edge washes, DESIGN.md 8.6, aren't modeled: cards measure the same with them), the
 * cursor glow's brightest spot behind the card while it's hovered (its soft fill, plus two crossing lit
 * lines as the glass's blur leaves them, below), the glass's sheen at its brightest (the top-left
 * corner's), the grain's specks taken as white, the card's own tint, then the accent glare's peak, screen-blended. The text itself isn't lightened by the
 * glare here, so the model errs on the safe side. qa/polish-2a/contrast.mjs checks it against rendered
 * pixels.
 */
import { fromOklab, hex, luminance, oklab, rgb, type Rgb } from './color-math';
import { color, contrast, lightColor, token, translucent } from './tokens';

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
  const white: Rgb = [1, 1, 1];
  const sheen = parseFloat(token('glass-card-sheen-start'));
  const grain = parseFloat(token('glass-card-grain-opacity'));
  return hex(over(over(litPage(), white, sheen), white, grain));
}

/** The page under a card: the glow's brightest spot under the glass (the soft fill and two crossing lit lines,
    blurred), whichever color. */
const litPage = (): Rgb =>
  (['pink', 'purple', 'blue', 'cyan'] as const)
    .map((name) => {
      const fill = translucent(`glow-fill-${name}`);
      const line = translucent(`glow-line-${name}`);
      const lit = Math.min(1, 2 * blurredLine()) * line.alpha;
      return over(over(rgb(color('bg')), rgb(fill.hex), fill.alpha), rgb(line.hex), lit);
    })
    .sort((a, b) => lum(b) - lum(a))[0];

/** A glare: its color and peak alpha (0-1). */
export interface Glare {
  hex: string;
  alpha: number;
}

/** The brightest background behind a hovered card's title: the tinted card, with the glare's peak screen-blended. */
export function titleBackground(glare: Glare): string {
  // The card's own tint (--card-tint) is under the glare.
  const card = over(rgb(cardBackground()), rgb(glare.hex), parseFloat(token('card-tint')) / 100);
  return hex(screen(card, rgb(glare.hex), glare.alpha));
}

/**
 * What a hovered card's text really sits on, `at` of the way from the glass's brightest corner (0) to its
 * darkest (1): the sheen there, the grain as the gray it averages to, the card's own tint and the glare's peak.
 * Within about 0.1 of the drawn contrast (qa/fuller-page/glare.mjs).
 */
export function textBackground(glare: Glare, at: number): string {
  const [start, end] = ['start', 'end'].map((side) => parseFloat(token(`glass-card-sheen-${side}`)));
  const glass = over(litPage(), [1, 1, 1], start + (end - start) * at);
  const card = over(glass, [0.5, 0.5, 0.5], parseFloat(token('glass-card-grain-opacity')));
  const tinted = over(card, rgb(glare.hex), parseFloat(token('card-tint')) / 100);
  return hex(screen(tinted, rgb(glare.hex), glare.alpha));
}

/** Every color the band puts on the title: text -> from -> to -> text, in OKLab, 32 steps each. */
function bandColors(from: string, to: string, text: string): string[] {
  const stops = [text, from, to, text].map((h) => oklab(rgb(h)));
  const out: string[] = [];
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      out.push(hex(fromOklab(stops[k].map((v, j) => v + (stops[k + 1][j] - v) * t) as Rgb)));
    }
  }
  return out;
}

/** The band's lowest contrast on the card's brightest background (with its glare), and where it happens. */
export const shimmerContrast = (from: string, to: string, glare: Glare) =>
  bandContrast(from, to, titleBackground(glare), color('text'));

/** The same in the light theme, where the glare tints the card (multiply) instead of lightening it. */
export const lightShimmerContrast = (from: string, to: string, glare: Glare) =>
  bandContrast(from, to, lightTitleBackground(glare), lightColor('text'));

/** The card's own tint in the light theme: the same as --card-tint in the light block of tokens.css. */
const LIGHT_TINT = 0.08;

/** The darkest background behind a hovered card's title in the light theme: the tinted cream under the glare's peak. */
export function lightTitleBackground(glare: Glare): string {
  const base = over(rgb(lightColor('bg')), rgb(glare.hex), LIGHT_TINT);
  return hex(over(base, base.map((v, i) => v * rgb(glare.hex)[i]) as Rgb, glare.alpha));
}

function bandContrast(from: string, to: string, background: string, text: string) {
  let lowest = { ratio: Infinity, color: '', background };
  for (const c of bandColors(from, to, text)) {
    const ratio = contrast(c, background);
    if (ratio < lowest.ratio) lowest = { ratio, color: c, background };
  }
  return lowest;
}
