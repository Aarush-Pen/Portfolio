/**
 * Reads design tokens out of src/styles/tokens.css at build time, so raw values live in one
 * place. Use it where a literal value is needed outside CSS (meta theme-color, favicons, the build's
 * contrast checks, /preview/colors and /preview/logos).
 * Relies on the file shape described at the top of tokens.css.
 */
import tokensCss from '../styles/tokens.css?raw';
import { presetNames } from './project-colors';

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
/** The light theme's own values; anything missing there is the same in both themes. */
const light = vars(block(":root[data-theme='light']"));
const sm = vars(block('@media (width >= 40rem)'));
const md = vars(block('@media (width >= 48rem)'));

function prefixed(map: Map<string, string>, prefix: string) {
  return [...map]
    .filter(([k, v]) => k.startsWith(prefix) && v !== 'initial' && !k.includes('*'))
    .map(([k, value]) => ({ name: k.slice(prefix.length), value }));
}

interface ColorToken {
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
const colors: ColorToken[] = [...rawColors].map(([name, value]) => {
  const alias = /^var\(--color-([\w-]+)\)$/.exec(value);
  return { name, value: resolveColor(name), ...(alias && { aliasOf: alias[1] }) };
});

/** Hex value of a color token. Throws at build time if the token doesn't exist. */
export function color(name: string): string {
  const token = colors.find((c) => c.name === name);
  if (!token) throw new Error(`Unknown color token --color-${name} (src/styles/tokens.css)`);
  return token.value;
}

/** Hex value of a color token in the light theme. */
export function lightColor(name: string, seen: string[] = []): string {
  const value = light.get(`color-${name}`) ?? rawColors.get(name);
  if (value === undefined || seen.includes(name)) throw new Error(`tokens.css: no light value for --color-${name}`);
  const alias = /^var\(--color-([\w-]+)\)$/.exec(value);
  return alias ? lightColor(alias[1], [...seen, name]) : value.toLowerCase();
}

/** The project color presets (`--color-project-<name>`), in file order (lib/project-colors.ts). */
export const projectPresets = presetNames(tokensCss) as [string, ...string[]];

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

export { contrast } from './color-math';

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

/** Spacing tokens that are not plain steps of the scale. */
export const layoutSpacing = [
  'gutter',
  'space-section',
  'space-edge',
  'space-card',
  'space-eyebrow',
  'space-heading',
  'header-height',
  'logo-size',
].map((name) => ({ name, ...responsive(name) }));

/** "1.875rem" -> 30. Leaves anything that isn't rem untouched. */
export function px(value: string): string {
  const rem = /^([\d.]+)rem$/.exec(value);
  return rem ? String(parseFloat(rem[1]) * 16) : value;
}
