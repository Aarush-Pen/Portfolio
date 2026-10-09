/**
 * The color names a project's content file (and its Pages CMS form) can use for the card's accent and
 * the title shimmer's two colors (DESIGN.md 8.15, 8.37). The presets are the `--color-project-<name>`
 * tokens in src/styles/tokens.css, in file order: that block is the one list, read through
 * `presetNames()` by the schema (via lib/tokens.ts), cms:check (from the file) and /preview/colors.
 * No imports, so the build scripts can read it too.
 */

/** The preset names in a tokens.css text (`--color-project-<name>`), in file order. */
export function presetNames(css: string): string[] {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...plain.matchAll(/--color-project-([a-z]+)\s*:/g)].map(([, name]) => name);
}

/** A preset's label in the CMS and on /preview/colors: "sunflower" -> "Sunflower". */
export const presetLabel = (name: string) => name[0].toUpperCase() + name.slice(1);

/** "Auto: match cover image": the image's most vibrant color (image color 1). The default accent. */
export const AUTO = 'auto';
/** Shimmer only, "Match accent": the card's accent. The default shimmer start. */
export const MATCH_ACCENT = 'accent';
/** "Custom hex": the color in the field's hex twin (accentHex, shimmerFromHex, shimmerToHex). */
export const CUSTOM = 'custom';
/** "Image color 1" to "Image color 5", numbered as lib/image-palette.ts extracts them. */
export const imageChoices = ['image-1', 'image-2', 'image-3', 'image-4', 'image-5'] as const;

/** A custom hex, as the CMS and the schema accept it: # and six hex digits. */
export const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** The accent field's options, in the CMS's order. */
export const accentChoices = (presets: readonly string[]): [string, ...string[]] => [AUTO, ...imageChoices, ...presets, CUSTOM];

/** The shimmer fields' options: the accent's, plus "Match accent" after Auto. */
export const shimmerChoices = (presets: readonly string[]): [string, ...string[]] => [AUTO, MATCH_ACCENT, ...imageChoices, ...presets, CUSTOM];

/** An option's label in the CMS and on /preview/colors. */
export function choiceLabel(value: string): string {
  if (value === AUTO) return 'Auto: match cover image';
  if (value === MATCH_ACCENT) return 'Match accent';
  if (value === CUSTOM) return 'Custom hex';
  const image = /^image-(\d)$/.exec(value);
  return image ? `Image color ${image[1]}` : presetLabel(value);
}

/** The three color fields: the select, its hex twin, and the label the CMS shows. */
export const colorFields = [
  { field: 'accent', hex: 'accentHex', label: 'Accent' },
  { field: 'shimmerFrom', hex: 'shimmerFromHex', label: 'Shimmer start' },
  { field: 'shimmerTo', hex: 'shimmerToHex', label: 'Shimmer end' },
] as const;
