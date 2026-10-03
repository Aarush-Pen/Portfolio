/**
 * Reads design tokens out of src/styles/tokens.css at build time, so raw values live in one
 * place. Use it where a literal value is needed outside CSS (meta theme-color, /styleguide).
 * Relies on the file shape described at the top of tokens.css.
 */
import tokensCss from '../styles/tokens.css?raw';

const css = tokensCss.replace(/\/\*[\s\S]*?\*\//g, '');

/** Contents of the first `{ ... }` block after `start`, nested blocks included. */
function block(start: string): string {
  const at = css.indexOf(start);
  if (at === -1) throw new Error(`tokens.css: missing "${start}"`);
  const open = css.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`tokens.css: unclosed block after "${start}"`);
}

/** Custom properties declared in a block, without the leading dashes. */
function vars(source: string): Map<string, string> {
  return new Map([...source.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()]));
}

const theme = vars(block('@theme static'));
const root = vars(block(':root'));
const sm = vars(block('@media (width >= 40rem)'));
const md = vars(block('@media (width >= 48rem)'));

function prefixed(map: Map<string, string>, prefix: string) {
  return [...map]
    .filter(([k, v]) => k.startsWith(prefix) && v !== 'initial' && !k.includes('*'))
    .map(([k, value]) => ({ name: k.slice(prefix.length), value }));
}

export interface ColorToken {
  /** Name without the --color- prefix, e.g. "text-muted". */
  name: string;
  /** Hex value, lowercase. An alias (`var(--color-accent-2)`) resolves to its target's hex. */
  value: string;
  /** The token an alias points to, e.g. "accent-2" for --color-link-hover. */
  aliasOf?: string;
}

const rawColors = new Map(prefixed(theme, 'color-').map((c) => [c.name, c.value.toLowerCase()]));

/** Follows `var(--color-x)` aliases to a hex value. */
function resolveColor(name: string, seen: string[] = []): string {
  const value = rawColors.get(name);
  if (value === undefined) throw new Error(`Unknown color token --color-${name} (src/styles/tokens.css)`);
  const alias = /^var\(--color-([\w-]+)\)$/.exec(value);
  if (!alias) return value;
  if (seen.includes(name)) throw new Error(`tokens.css: color alias loop at --color-${name}`);
  return resolveColor(alias[1], [...seen, name]);
}

/** Every --color-* token, in file order. */
export const colors: ColorToken[] = [...rawColors].map(([name, value]) => {
  const alias = /^var\(--color-([\w-]+)\)$/.exec(value);
  return { name, value: resolveColor(name), ...(alias && { aliasOf: alias[1] }) };
});

/** Hex value of a color token. Throws at build time if the token doesn't exist. */
export function color(name: string): string {
  const token = colors.find((c) => c.name === name);
  if (!token) throw new Error(`Unknown color token --color-${name} (src/styles/tokens.css)`);
  return token.value;
}

/** The raw value of any custom property in tokens.css, theme first, e.g. token('glare-violet'). */
export function token(name: string): string {
  const value = theme.get(name) ?? root.get(name);
  if (value === undefined) throw new Error(`tokens.css: missing --${name}`);
  return value;
}

/** A see-through color token, `color-mix(in srgb, var(--color-x) N%, transparent)`, as hex and alpha. */
export function translucent(name: string): { hex: string; alpha: number } {
  const match = /^color-mix\(in srgb,\s*var\(--color-([\w-]+)\)\s+([\d.]+)%,\s*transparent\)$/.exec(token(name));
  if (!match) throw new Error(`tokens.css: --${name} isn't color-mix(in srgb, var(--color-x) N%, transparent)`);
  return { hex: color(match[1]), alpha: parseFloat(match[2]) / 100 };
}

/** WCAG 2.2 contrast ratio between two #rrggbb colors (1 to 21). */
export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export interface Responsive {
  base: string;
  /** Value from 640 px up, when it changes there. */
  sm?: string;
  /** Value from 768 px up, when it changes there. */
  md?: string;
}

const responsive = (key: string): Responsive => {
  const base = root.get(key);
  if (base === undefined) throw new Error(`tokens.css: missing --${key}`);
  return { base, sm: sm.get(key), md: md.get(key) };
};

export interface TypeStyle {
  name: string;
  family: string;
  weight: string;
  size: Responsive;
  leading: Responsive;
}

/** Every type-* text style, in file order. */
export const typeStyles: TypeStyle[] = [...root.keys()]
  .filter((k) => /^type-[\w]+-family$/.test(k))
  .map((k) => k.slice('type-'.length, -'-family'.length))
  .map((name) => ({
    name,
    family: root.get(`type-${name}-family`) === 'var(--font-display)' ? 'Manrope' : 'Inter',
    weight: root.get(`type-${name}-weight`) ?? '',
    size: responsive(`type-${name}-size`),
    leading: responsive(`type-${name}-leading`),
  }));

/** Base unit of Tailwind's spacing scale (p-4 = 4 × this). */
export const spacingUnit = theme.get('spacing') ?? '0.25rem';

/** Spacing tokens that are not plain steps of the scale. */
export const layoutSpacing = [
  'gutter',
  'space-section',
  'space-card',
  'header-height',
  'logo-size',
].map((name) => ({ name, ...responsive(name) }));

export const radii = prefixed(theme, 'radius-');
export const shadows = prefixed(theme, 'shadow-');
export const easings = prefixed(theme, 'ease-');
export const durations = [...root]
  .filter(([k]) => k.startsWith('dur-') || k === 'stagger')
  .map(([name, value]) => ({ name, value }));
export const breakpoints = prefixed(theme, 'breakpoint-');
export const containers = prefixed(theme, 'container-');

/** "1.875rem" -> 30. Leaves anything that isn't rem untouched. */
export function px(value: string): string {
  const rem = /^([\d.]+)rem$/.exec(value);
  return rem ? String(parseFloat(rem[1]) * 16) : value;
}
