/**
 * Reads design tokens out of src/styles/tokens.css at build time, so raw values live in one
 * place. Use it where a literal value is needed outside CSS (meta theme-color, /styleguide).
 */
import tokensCss from '../styles/tokens.css?raw';

export interface ColorToken {
  /** Name without the --color- prefix, e.g. "text-muted". */
  name: string;
  /** Hex value as written in tokens.css. */
  value: string;
}

/** Every --color-* token, in file order. */
export const colors: ColorToken[] = [
  ...tokensCss.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi),
].map(([, name, value]) => ({ name, value: value.toLowerCase() }));

/** Hex value of a color token. Throws at build time if the token doesn't exist. */
export function color(name: string): string {
  const token = colors.find((c) => c.name === name);
  if (!token) throw new Error(`Unknown color token --color-${name} (src/styles/tokens.css)`);
  return token.value;
}
